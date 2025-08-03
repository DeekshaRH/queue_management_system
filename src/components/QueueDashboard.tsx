import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, 
  Plus, 
  ArrowUp, 
  ArrowDown, 
  UserCheck, 
  X, 
  Clock, 
  TrendingUp,
  BarChart3,
  LogOut
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Token {
  id: string;
  number: number;
  customerName: string;
  addedAt: Date;
  status: 'waiting' | 'serving' | 'completed' | 'cancelled';
}

interface Queue {
  id: string;
  name: string;
  tokens: Token[];
  createdAt: Date;
}

interface QueueDashboardProps {
  userEmail: string;
  onLogout: () => void;
}

const QueueDashboard = ({ userEmail, onLogout }: QueueDashboardProps) => {
  const { toast } = useToast();
  const [queues, setQueues] = useState<Queue[]>([
    {
      id: '1',
      name: 'Customer Service',
      createdAt: new Date(),
      tokens: [
        { id: '1', number: 1, customerName: 'John Doe', addedAt: new Date(Date.now() - 1800000), status: 'waiting' },
        { id: '2', number: 2, customerName: 'Jane Smith', addedAt: new Date(Date.now() - 1200000), status: 'waiting' },
        { id: '3', number: 3, customerName: 'Bob Johnson', addedAt: new Date(Date.now() - 600000), status: 'waiting' },
      ]
    },
    {
      id: '2',
      name: 'Technical Support',
      createdAt: new Date(),
      tokens: [
        { id: '4', number: 1, customerName: 'Alice Brown', addedAt: new Date(Date.now() - 900000), status: 'waiting' },
      ]
    }
  ]);
  
  const [selectedQueue, setSelectedQueue] = useState<string>(queues[0]?.id || '');
  const [newQueueName, setNewQueueName] = useState('');
  const [newCustomerName, setNewCustomerName] = useState('');

  const currentQueue = queues.find(q => q.id === selectedQueue);

  const createQueue = () => {
    if (!newQueueName.trim()) return;
    
    const newQueue: Queue = {
      id: Date.now().toString(),
      name: newQueueName,
      tokens: [],
      createdAt: new Date()
    };
    
    setQueues([...queues, newQueue]);
    setNewQueueName('');
    setSelectedQueue(newQueue.id);
    toast({
      title: "Queue Created",
      description: `${newQueueName} queue has been created successfully.`
    });
  };

  const addToken = () => {
    if (!newCustomerName.trim() || !currentQueue) return;
    
    const newToken: Token = {
      id: Date.now().toString(),
      number: currentQueue.tokens.length + 1,
      customerName: newCustomerName,
      addedAt: new Date(),
      status: 'waiting'
    };
    
    setQueues(queues.map(q => 
      q.id === selectedQueue 
        ? { ...q, tokens: [...q.tokens, newToken] }
        : q
    ));
    setNewCustomerName('');
    toast({
      title: "Token Added",
      description: `Token #${newToken.number} for ${newCustomerName} has been added to the queue.`
    });
  };

  const moveToken = (tokenId: string, direction: 'up' | 'down') => {
    if (!currentQueue) return;
    
    const tokens = [...currentQueue.tokens];
    const currentIndex = tokens.findIndex(t => t.id === tokenId);
    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    
    if (newIndex < 0 || newIndex >= tokens.length) return;
    
    [tokens[currentIndex], tokens[newIndex]] = [tokens[newIndex], tokens[currentIndex]];
    
    setQueues(queues.map(q => 
      q.id === selectedQueue 
        ? { ...q, tokens }
        : q
    ));
    
    toast({
      title: "Token Moved",
      description: `Token has been moved ${direction} in the queue.`
    });
  };

  const serveToken = (tokenId: string) => {
    setQueues(queues.map(q => 
      q.id === selectedQueue 
        ? { 
            ...q, 
            tokens: q.tokens.map(t => 
              t.id === tokenId 
                ? { ...t, status: 'serving' as const }
                : t
            )
          }
        : q
    ));
    
    toast({
      title: "Token Called for Service",
      description: "Customer has been called for service."
    });
  };

  const cancelToken = (tokenId: string) => {
    setQueues(queues.map(q => 
      q.id === selectedQueue 
        ? { 
            ...q, 
            tokens: q.tokens.filter(t => t.id !== tokenId)
          }
        : q
    ));
    
    toast({
      title: "Token Cancelled",
      description: "Token has been removed from the queue."
    });
  };

  const getWaitTime = (token: Token) => {
    const waitMinutes = Math.floor((Date.now() - token.addedAt.getTime()) / 60000);
    return `${waitMinutes}m`;
  };

  const getStatusColor = (status: Token['status']) => {
    switch (status) {
      case 'waiting': return 'bg-yellow-500';
      case 'serving': return 'bg-green-500';
      case 'completed': return 'bg-blue-500';
      case 'cancelled': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Users className="w-4 h-4 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Queue Flow Pro</h1>
              <p className="text-sm text-muted-foreground">Logged in as {userEmail}</p>
            </div>
          </div>
          <Button variant="outline" onClick={onLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <Tabs defaultValue="queues" className="space-y-6">
          <TabsList>
            <TabsTrigger value="queues">Queue Management</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="queues" className="space-y-6">
            {/* Queue Selection & Creation */}
            <Card>
              <CardHeader>
                <CardTitle>Queue Management</CardTitle>
                <CardDescription>Create and manage your service queues</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex space-x-4">
                  <div className="flex-1">
                    <Input
                      placeholder="Enter queue name"
                      value={newQueueName}
                      onChange={(e) => setNewQueueName(e.target.value)}
                    />
                  </div>
                  <Button onClick={createQueue}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Queue
                  </Button>
                </div>
                
                <div className="flex space-x-2">
                  {queues.map(queue => (
                    <Button
                      key={queue.id}
                      variant={selectedQueue === queue.id ? "default" : "outline"}
                      onClick={() => setSelectedQueue(queue.id)}
                    >
                      {queue.name}
                      <Badge variant="secondary" className="ml-2">
                        {queue.tokens.length}
                      </Badge>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {currentQueue && (
              <>
                {/* Add Token */}
                <Card>
                  <CardHeader>
                    <CardTitle>Add Customer to {currentQueue.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex space-x-4">
                      <div className="flex-1">
                        <Input
                          placeholder="Customer name"
                          value={newCustomerName}
                          onChange={(e) => setNewCustomerName(e.target.value)}
                        />
                      </div>
                      <Button onClick={addToken}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Token
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Queue Display */}
                <Card>
                  <CardHeader>
                    <CardTitle>{currentQueue.name} - Current Queue</CardTitle>
                    <CardDescription>
                      {currentQueue.tokens.length} customers waiting
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {currentQueue.tokens.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        No customers in queue
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {currentQueue.tokens.map((token, index) => (
                          <div key={token.id} className="flex items-center justify-between p-4 border rounded-lg">
                            <div className="flex items-center space-x-4">
                              <div className="flex items-center space-x-2">
                                <div className={`w-3 h-3 rounded-full ${getStatusColor(token.status)}`} />
                                <span className="font-mono font-bold">#{token.number}</span>
                              </div>
                              <div>
                                <p className="font-medium">{token.customerName}</p>
                                <p className="text-sm text-muted-foreground">
                                  <Clock className="w-3 h-3 inline mr-1" />
                                  Waiting: {getWaitTime(token)}
                                </p>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-2">
                              {index > 0 && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => moveToken(token.id, 'up')}
                                >
                                  <ArrowUp className="w-4 h-4" />
                                </Button>
                              )}
                              {index < currentQueue.tokens.length - 1 && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => moveToken(token.id, 'down')}
                                >
                                  <ArrowDown className="w-4 h-4" />
                                </Button>
                              )}
                              {index === 0 && token.status === 'waiting' && (
                                <Button
                                  onClick={() => serveToken(token.id)}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  <UserCheck className="w-4 h-4 mr-2" />
                                  Serve
                                </Button>
                              )}
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => cancelToken(token.id)}
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Average Wait Time</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">12m 30s</div>
                  <p className="text-xs text-muted-foreground">
                    +2.1m from last hour
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Tokens Today</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">147</div>
                  <p className="text-xs text-muted-foreground">
                    +12% from yesterday
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Queue Efficiency</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">94.2%</div>
                  <p className="text-xs text-muted-foreground">
                    +1.3% from last week
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Queue Length Trends</CardTitle>
                <CardDescription>Average queue length throughout the day</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <BarChart3 className="w-12 h-12 mx-auto mb-2" />
                    <p>Chart visualization would appear here</p>
                    <p className="text-sm">Real analytics available with Supabase integration</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default QueueDashboard;