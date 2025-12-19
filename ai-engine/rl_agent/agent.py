import torch
import torch.nn as nn
import torch.optim as optim
import random
import numpy as np

class DQN(nn.Module):
    def __init__(self, state_dim, action_dim):
        super(DQN, self).__init__()
        self.fc = nn.Sequential(
            nn.Linear(state_dim, 128),
            nn.ReLU(),
            nn.Linear(128, 64),
            nn.ReLU(),
            nn.Linear(64, action_dim)
        )

    def forward(self, x):
        return self.fc(x)

class RLAgent:
    def __init__(self, state_dim=10, action_dim=4):
        self.action_dim = action_dim
        self.model = DQN(state_dim, action_dim)
        self.optimizer = optim.Adam(self.model.parameters(), lr=0.001)
        self.criterion = nn.MSELoss()
        self.epsilon = 0.1
        
        # Actions: 0=Monitor, 1=Alert, 2=Block IP, 3=Throttle
        self.action_map = {
            0: "MONITOR",
            1: "ALERT_ANALYST",
            2: "BLOCK_IP",
            3: "THROTTLE_TRAFFIC"
        }

    def select_action(self, state):
        # State: [feature_vector]
        if random.random() < self.epsilon:
            return random.randint(0, self.action_dim - 1)
        
        with torch.no_grad():
            state_tensor = torch.FloatTensor(state).unsqueeze(0)
            q_values = self.model(state_tensor)
            return torch.argmax(q_values).item()

    def get_action_name(self, action_idx):
        return self.action_map.get(action_idx, "UNKNOWN")

    def train_step(self, state, action, reward, next_state, done):
        # Placeholder for training logic
        pass
