import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, Package, MessageSquare, TrendingUp, Activity, Calendar, Mail, Star, ArrowLeft } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { formatDistanceToNow } from "date-fns";
import { Link } from "wouter";

interface DashboardStats {
  totalUsers: number;
  totalItems: number;
  totalMessages: number;
  totalConversations: number;
  newUsersThisWeek: number;
  activeUsersThisWeek: number;
  itemsPostedThisWeek: number;
  messagesThisWeek: number;
}

interface UserData {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  location: string;
  createdAt: string;
  itemCount: number;
  messageCount: number;
  emailFeatureUpdates: boolean;
  emailCommunityNews: boolean;
  emailSellerTips: boolean;
}

interface ItemAnalytics {
  id: number;
  title: string;
  category: string;
  price: number;
  location: string;
  status: string;
  createdAt: string;
  authorName: string;
  messageCount: number;
  savedCount: number;
}

export default function AdminDashboard() {
  const { user } = useAuth();

  // Debug logging for admin access
  console.log('AdminDashboard - Current user:', user);
  console.log('AdminDashboard - User email:', user?.email);
  console.log('AdminDashboard - Is admin?', user?.email === 'sofiemaltha@gmail.com');

  // Check if user is admin (you can modify this logic)
  const isAdmin = user?.email === 'sofiemaltha@gmail.com';

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ['/api/admin/stats'],
    enabled: isAdmin,
  });

  const { data: users, isLoading: usersLoading } = useQuery<UserData[]>({
    queryKey: ['/api/admin/users'],
    enabled: isAdmin,
  });

  const { data: items, isLoading: itemsLoading } = useQuery<ItemAnalytics[]>({
    queryKey: ['/api/admin/items'],
    enabled: isAdmin,
  });

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>
              You don't have permission to access the admin dashboard.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (statsLoading || usersLoading || itemsLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-primary-teal border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Link href="/profile/settings">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Settings
              </Button>
            </Link>
          </div>
          <h1 className="text-3xl font-bold text-text-dark">Admin Dashboard</h1>
          <p className="text-text-secondary mt-2">
            Monitor your Swiss marketplace performance and user activity
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalUsers || 0}</div>
              <p className="text-xs text-muted-foreground">
                +{stats?.newUsersThisWeek || 0} this week
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Items</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalItems || 0}</div>
              <p className="text-xs text-muted-foreground">
                +{stats?.itemsPostedThisWeek || 0} this week
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Messages</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalMessages || 0}</div>
              <p className="text-xs text-muted-foreground">
                +{stats?.messagesThisWeek || 0} this week
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Users</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.activeUsersThisWeek || 0}</div>
              <p className="text-xs text-muted-foreground">
                Last 7 days
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Data */}
        <Tabs defaultValue="users" className="space-y-6">
          <TabsList>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="items">Items</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>User Management</CardTitle>
                <CardDescription>
                  View all registered users and their activity
                </CardDescription>
              </CardHeader>
              <CardContent className="max-h-96 overflow-y-auto">
                <div className="space-y-4">
                  {users?.map((user: UserData) => (
                    <div key={user.id} className="flex flex-col lg:flex-row lg:items-center gap-4 p-4 border rounded-lg">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium truncate">{user.firstName} {user.lastName}</h3>
                        <p className="text-sm text-text-secondary truncate">{user.email}</p>
                        <p className="text-sm text-text-secondary truncate">{user.location}</p>
                        <p className="text-xs text-text-secondary">
                          Joined {formatDistanceToNow(new Date(user.createdAt))} ago
                        </p>
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-4">
                        <div className="text-center min-w-[60px]">
                          <p className="text-sm font-medium">{user.itemCount}</p>
                          <p className="text-xs text-text-secondary">Items</p>
                        </div>
                        <div className="text-center min-w-[60px]">
                          <p className="text-sm font-medium">{user.messageCount}</p>
                          <p className="text-xs text-text-secondary">Messages</p>
                        </div>
                        
                        <div className="flex flex-wrap gap-1 min-w-[120px]">
                          {user.emailFeatureUpdates && <Badge variant="secondary" className="text-xs whitespace-nowrap">Features</Badge>}
                          {user.emailCommunityNews && <Badge variant="secondary" className="text-xs whitespace-nowrap">Community</Badge>}
                          {user.emailSellerTips && <Badge variant="secondary" className="text-xs whitespace-nowrap">Tips</Badge>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="items">
            <Card>
              <CardHeader>
                <CardTitle>Item Analytics</CardTitle>
                <CardDescription>
                  Track item performance and engagement
                </CardDescription>
              </CardHeader>
              <CardContent className="max-h-96 overflow-y-auto">
                <div className="space-y-4">
                  {items?.map((item: ItemAnalytics) => (
                    <div key={item.id} className="flex flex-col lg:flex-row lg:items-center gap-4 p-4 border rounded-lg">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium truncate">{item.title}</h3>
                        <p className="text-sm text-text-secondary truncate">
                          {item.category} • {item.location} • by {item.authorName}
                        </p>
                        <p className="text-sm text-text-secondary">
                          Posted {formatDistanceToNow(new Date(item.createdAt))} ago
                        </p>
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-4">
                        <Badge variant={
                          item.status === 'available' ? 'default' :
                          item.status === 'reserved' ? 'secondary' : 'outline'
                        } className="whitespace-nowrap">
                          {item.status}
                        </Badge>
                        
                        <div className="text-center min-w-[60px]">
                          <p className="text-sm font-medium">{item.price ? `CHF ${item.price}` : 'Free'}</p>
                        </div>
                        
                        <div className="text-center min-w-[70px]">
                          <p className="text-sm font-medium">{item.messageCount}</p>
                          <p className="text-xs text-text-secondary">Messages</p>
                        </div>
                        
                        <div className="text-center min-w-[60px]">
                          <p className="text-sm font-medium">{item.savedCount}</p>
                          <p className="text-xs text-text-secondary">Saved</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Email Marketing Insights</CardTitle>
                  <CardDescription>User email preferences breakdown</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Feature Updates</span>
                      <span className="font-medium">
                        {users?.filter((u: UserData) => u.emailFeatureUpdates).length || 0} users
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Community News</span>
                      <span className="font-medium">
                        {users?.filter((u: UserData) => u.emailCommunityNews).length || 0} users
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Seller Tips</span>
                      <span className="font-medium">
                        {users?.filter((u: UserData) => u.emailSellerTips).length || 0} users
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>Common admin tasks</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button variant="outline" className="w-full justify-start">
                    <Mail className="w-4 h-4 mr-2" />
                    Send Marketing Email
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Export Analytics
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Users className="w-4 h-4 mr-2" />
                    Export User Data
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}