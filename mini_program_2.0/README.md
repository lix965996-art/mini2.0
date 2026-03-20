# 帮帮农小程序 (BangBangNong)

## 项目介绍

帮帮农是一款基于C2F（Consumer to Farm）产地直提模式的微信小程序，旨在解决农产品物流贵、农民不会操作智能手机的问题。用户可以通过小程序查看附近农场，预约时间前往采摘/搬运，并通过扫码支付完成交易。

## 核心功能

1. **地图/列表模式**：用户可以通过地图或列表形式查看附近的农场
2. **预约系统**：用户可以预约前往农场的时间，方便农户准备
3. **一键导航**：直接从小程序导航到农场位置
4. **扫码支付**：到达农场后扫描农户静态码完成支付
5. **环保统计**：记录用户通过直提模式减少的碳排放

## 技术栈

- 框架：微信小程序原生 (WXML, WXSS, TypeScript)
- 地图能力：腾讯地图 SDK
- UI风格：田园风、简约、绿色清新

## 项目结构

```
mini_program_2.0/
├── miniprogram/             # 小程序源码
│   ├── pages/               # 页面文件夹
│   │   ├── index/           # 首页（地图/列表视图）
│   │   ├── detail/          # 农场详情页
│   │   ├── reservation/     # 预约页面
│   │   ├── scan/            # 扫码支付页面
│   │   ├── profile/         # 个人中心页面
│   │   └── payment-success/ # 支付成功页面
│   ├── utils/               # 工具类
│   │   ├── mockData.js      # 模拟数据服务
│   │   └── mapService.js    # 地图服务工具
│   ├── components/          # 组件目录
│   ├── images/              # 图片资源
│   ├── app.json             # 全局配置
│   ├── app.ts               # 小程序入口文件
│   └── app.wxss             # 全局样式
├── typings/                 # TypeScript类型定义
└── project.config.json      # 项目配置文件
```

## 用户角色

- **买家（城市居民/批发团长）**：主要用户，使用小程序查找农场、预约、导航和支付
- **农户**：接收预约信息和支付通知

## 业务流程

1. 用户在小程序查看附近农场
2. 选择心仪农场并预约时间
3. 在约定时间开车前往（使用一键导航）
4. 到达农场后，现场采摘/搬运
5. 扫描农户墙上的静态码支付
6. 农户侧云喇叭播报到账信息

## 环保价值

通过减少中间物流环节，帮帮农小程序不仅为用户节省了物流费用，也减少了碳排放，为环保事业做出了贡献。应用内置碳排放计算器，让用户直观感受到自己的环保贡献。

## 开发说明

### 后端 API 对接

小程序已集成 Web 端 SpringBoot 后端 API，实现农场数据同步：

**后端配置：**
- 后端地址：`http://localhost:9090`
- 数据库：MySQL `smart-agriculture`
- 农场数据表：`statistic`

**API 接口：**
| 接口 | 方法 | 说明 |
|------|------|------|
| `/statistic` | GET | 获取所有农场列表 |
| `/statistic/{id}` | GET | 获取农场详情 |
| `/statistic/dashboard` | GET | 获取大屏农场数据 |
| `/statistic/page` | GET | 分页获取农场列表 |

**数据字段映射：**
| 后端字段 | 小程序字段 | 说明 |
|---------|-----------|------|
| `farm` | `farmName` | 农田名称 |
| `keeper` | `farmerName` | 农户名称 |
| `address` | `address` | 地址 |
| `crop` | `cropName` | 作物名称 |
| `centerLng` | `location.longitude` | 中心经度 |
| `centerLat` | `location.latitude` | 中心纬度 |
| `coordinates` | `coordinates` | 区域坐标JSON |

### 开发环境配置

1. **启动后端服务**
   ```bash
   cd C:\Users\邹慧琳\Desktop\BangBangAgro_web\smart-arether-master\springboot
   mvn spring-boot:run
   # 或双击 restart-springboot.bat
   ```

2. **微信开发者工具配置**
   - 打开"详情" -> "本地设置"
   - 勾选"不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书"
   - 这样才能在开发环境访问 `localhost` 接口

3. **生产环境配置**
   - 修改 `utils/api.js` 中的 `BASE_URL` 为正式域名
   - 在微信公众平台配置服务器域名

### 数据加载逻辑

小程序采用**优先后端、回退模拟**的数据加载策略：

1. 首先尝试从后端 API 获取农场数据
2. 如果后端请求失败或无数据，自动回退到模拟数据
3. 确保在任何情况下都能正常展示界面
