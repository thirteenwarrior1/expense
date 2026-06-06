import { useState, useMemo } from "react";
// currency fixed to INR; hook unused
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Users,
  Plus,
  Trash2,
  Share2,
  UserPlus,
  Mail,
  CheckCircle,
  Clock,
  MoreVertical,
} from "lucide-react";
import { formatCurrency } from "@/lib/currency";

interface SharedExpense {
  id: string;
  groupId: string;
  groupName: string;
  description: string;
  amount: number;
  paidBy: string;
  date: string;
}

interface FamilyMember {
  id: string;
  name: string;
  email: string;
  role: "owner" | "admin" | "member";
  status: "active" | "pending" | "invited";
  joinedDate: string;
  totalExpenses: number;
  totalShared: number;
}

const mockMembers: FamilyMember[] = [
  {
    id: "1",
    name: "You",
    email: "user@example.com",
    role: "owner",
    status: "active",
    joinedDate: "2024-01-01",
    totalExpenses: 5000,
    totalShared: 3500,
  },
  {
    id: "2",
    name: "Jane Smith",
    email: "jane@example.com",
    role: "admin",
    status: "active",
    joinedDate: "2024-01-05",
    totalExpenses: 2500,
    totalShared: 1800,
  },
  {
    id: "3",
    name: "Bob Johnson",
    email: "bob@example.com",
    role: "member",
    status: "active",
    joinedDate: "2024-01-08",
    totalExpenses: 1500,
    totalShared: 1200,
  },
  {
    id: "4",
    name: "Alice Brown",
    email: "alice@example.com",
    role: "member",
    status: "pending",
    joinedDate: "2024-01-12",
    totalExpenses: 0,
    totalShared: 0,
  },
];

interface SharedGroup {
  id: string;
  name: string;
  members: number;
  description: string;
  totalBalance: number;
}

const mockSharedExpenses: SharedExpense[] = [
  { id: "1", groupId: "1", groupName: "Family", description: "Groceries", amount: 1200, paidBy: "You", date: "2024-01-14" },
  { id: "2", groupId: "1", groupName: "Family", description: "Electric bill", amount: 850, paidBy: "Jane Smith", date: "2024-01-12" },
  { id: "3", groupId: "2", groupName: "Roommates", description: "Rent share", amount: 5000, paidBy: "You", date: "2024-01-01" },
  { id: "4", groupId: "1", groupName: "Family", description: "Internet", amount: 999, paidBy: "Bob Johnson", date: "2024-01-10" },
];

const mockGroups: SharedGroup[] = [
  {
    id: "1",
    name: "Family",
    members: 3,
    description: "Household expenses and shared costs",
    totalBalance: 2500,
  },
  {
    id: "2",
    name: "Roommates",
    members: 2,
    description: "Shared rent and utilities",
    totalBalance: 5000,
  },
];

export default function FamilyPage() {
  // INR only
  const [members, setMembers] = useState<FamilyMember[]>(mockMembers);
  const [groups, setGroups] = useState<SharedGroup[]>(mockGroups);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");

  const stats = useMemo(() => {
    const activeMembers = members.filter((m) => m.status === "active").length;
    const totalShared = members.reduce((sum, m) => sum + m.totalShared, 0);
    const pendingInvites = members.filter((m) => m.status === "pending").length;

    return { activeMembers, totalShared, pendingInvites };
  }, [members]);

  const handleInviteMember = () => {
    if (!inviteEmail) return;

    const newMember: FamilyMember = {
      id: `${Date.now()}`,
      name: inviteEmail.split("@")[0],
      email: inviteEmail,
      role: "member",
      status: "invited",
      joinedDate: new Date().toISOString().split("T")[0],
      totalExpenses: 0,
      totalShared: 0,
    };

    setMembers([...members, newMember]);
    setInviteEmail("");
    setShowInviteModal(false);
  };

  const handleRemoveMember = (id: string) => {
    if (confirm("Are you sure you want to remove this member?")) {
      setMembers(members.filter((m) => m.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Family & Groups</h1>
          <p className="text-gray-500">
            Share expenses with family and friends
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Active Members
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeMembers}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Total Shared
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(stats.totalShared)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Pending Invites
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {stats.pendingInvites}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Members Section */}
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Family Members
                </CardTitle>
                <CardDescription>
                  Manage people in your expense groups
                </CardDescription>
              </div>
              <Button
                onClick={() => setShowInviteModal(true)}
                className="gap-2"
              >
                <UserPlus className="h-4 w-4" />
                Invite
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-4 border border-gray-200 dark:border-slate-700 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium">{member.name}</p>
                        <span className="text-xs bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 px-2 py-0.5 rounded capitalize">
                          {member.role}
                        </span>
                        {member.status === "active" && (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        )}
                        {member.status === "pending" && (
                          <Clock className="h-4 w-4 text-yellow-600" />
                        )}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {member.email}
                      </p>
                      {member.status === "active" && (
                        <p className="text-xs text-gray-500 mt-1">
                          Joined {member.joinedDate} • Shared:{" "}
                          {formatCurrency(member.totalShared)}
                        </p>
                      )}
                    </div>
                    {member.role !== "owner" && (
                      <button
                        onClick={() => handleRemoveMember(member.id)}
                        className="p-2 hover:bg-red-100 dark:hover:bg-red-950 text-red-600 dark:text-red-400 rounded"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Groups Section */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Share2 className="h-5 w-5" />
                Groups
              </CardTitle>
              <CardDescription>Active shared groups</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {groups.map((group) => (
                <div
                  key={group.id}
                  className="p-4 border border-gray-200 dark:border-slate-700 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-medium">{group.name}</h3>
                    <button className="p-1 hover:bg-gray-200 dark:hover:bg-slate-700 rounded">
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    {group.description}
                  </p>
                  <div className="space-y-2">
                    <p className="text-xs text-gray-500">
                      👥 {group.members} members
                    </p>
                    <p className="font-semibold text-sm">
                      {formatCurrency(group.totalBalance)}
                    </p>
                  </div>
                </div>
              ))}

              <Button variant="outline" className="w-full gap-2">
                <Plus className="h-4 w-4" />
                Create Group
              </Button>
            </CardContent>
          </Card>

          {/* Shared Group Expenses */}
          <Card>
            <CardHeader>
              <CardTitle>Shared Expenses</CardTitle>
              <CardDescription>Expenses visible to your groups</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {mockSharedExpenses.map((exp) => (
                  <div
                    key={exp.id}
                    className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-slate-800 last:border-0"
                  >
                    <div>
                      <p className="font-medium text-sm">{exp.description}</p>
                      <p className="text-xs text-gray-500">
                        {exp.groupName} • {exp.paidBy} • {exp.date}
                      </p>
                    </div>
                    <span className="font-semibold">
                      {formatCurrency(exp.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Settlements */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Who Owes Who</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-2">
              <div className="flex justify-between">
                <span>Bob owes you</span>
                <span className="font-semibold text-green-600">
                  +{formatCurrency(300)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>You owe Jane</span>
                <span className="font-semibold text-red-600">
                  -{formatCurrency(500)}
                </span>
              </div>
              <Button variant="outline" className="w-full mt-4">
                Settle Up
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Invite Family Member</CardTitle>
              <CardDescription>
                Send an invite to add them to your expense group
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    type="email"
                    placeholder="member@example.com"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowInviteModal(false);
                    setInviteEmail("");
                  }}
                >
                  Cancel
                </Button>
                <Button onClick={handleInviteMember}>Send Invite</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
