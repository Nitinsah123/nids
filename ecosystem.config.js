module.exports = {
  apps : [
    {
      name: "nids-backend",
      script: "./backend/server.js",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: "production",
      }
    },
    {
      name: "nids-ai-engine",
      script: "./ai-engine/api.py",
      interpreter: "./ai-engine/venv/Scripts/python.exe", 
      instances: 1,
      autorestart: true,
      watch: false,
      args: "",
    },
    {
      name: "nids-sensor",
      script: "./sensor-service/main.py",
      interpreter: "./ai-engine/venv/Scripts/python.exe",
      instances: 1,
      autorestart: true,
      watch: false,
    },
    {
        name: "nids-honeypot",
        script: "./sensor-service/honeypot.py",
        interpreter: "./ai-engine/venv/Scripts/python.exe",
        instances: 1,
        autorestart: true,
        watch: false,
    },
    {
      name: "nids-frontend",
      script: "npm",
      args: "run dev",
      cwd: "./frontend",
      instances: 1,
      autorestart: true,
      watch: false,
    }
  ]
};
