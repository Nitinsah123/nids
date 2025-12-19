import torch
import torch.nn as nn
import torch.nn.functional as F

class GCNLayer(nn.Module):
    def __init__(self, in_features, out_features):
        super(GCNLayer, self).__init__()
        self.linear = nn.Linear(in_features, out_features)

    def forward(self, x, adj):
        # Simple GCN propagation: D^-0.5 * A * D^-0.5 * X * W
        # Here assuming normalized adjacency is passed
        support = self.linear(x)
        output = torch.spmm(adj, support)
        return output

class LateralMovementGNN(nn.Module):
    def __init__(self, num_nodes, in_features, hidden_features, out_features):
        super(LateralMovementGNN, self).__init__()
        self.gc1 = GCNLayer(in_features, hidden_features)
        self.gc2 = GCNLayer(hidden_features, out_features)
        self.dropout = 0.5
        
        # Learnable embeddings for nodes if no features present
        self.embeddings = nn.Parameter(torch.randn(num_nodes, in_features))

    def forward(self, adj, x=None):
        if x is None:
            x = self.embeddings
            
        x = F.relu(self.gc1(x, adj))
        x = F.dropout(x, self.dropout, training=self.training)
        x = self.gc2(x, adj)
        return F.log_softmax(x, dim=1)
    
    def predict_edge(self, src_idx, dst_idx, adj):
        # Predict likelihood of lateral movement between src and dst
        # Simple link prediction heuristic on embeddings
        x = self.forward(adj)
        src_emb = x[src_idx]
        dst_emb = x[dst_idx]
        score = torch.dot(src_emb, dst_emb)
        return torch.sigmoid(score)
