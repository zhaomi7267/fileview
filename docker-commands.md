# Docker 关键命令记录

## 容器管理

### 查看容器
```bash
docker ps          # 查看运行中的容器
docker ps -a       # 查看所有容器（包括已停止的）
```

### 进入容器
```bash
docker exec -it <容器ID或名称> /bin/bash
```

### 上传文件夹到容器
```bash
docker cp <本地文件夹路径> <容器ID或名称>:<容器内目标路径>
```
