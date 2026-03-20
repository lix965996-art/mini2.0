// 认证管理模块
// 处理用户注册、登录、token管理

const API_BASE_URL = 'https://api.bangbangnong.com'; // 替换为实际的API地址

class AuthManager {
  constructor() {
    this.token = null;
    this.userInfo = null;
    this.init();
  }

  // 初始化，从缓存读取token和用户信息
  init() {
    try {
      this.token = wx.getStorageSync('auth_token');
      this.userInfo = wx.getStorageSync('user_info');
    } catch (e) {
      console.error('初始化认证管理器失败:', e);
    }
  }

  // 检查是否已登录
  isLoggedIn() {
    return !!this.token && !!this.userInfo;
  }

  // 获取用户信息
  getUserInfo() {
    return this.userInfo;
  }

  // 获取用户角色
  getUserRole() {
    return this.userInfo ? this.userInfo.role : null;
  }

  // 发送验证码
  async sendVerificationCode(phone) {
    try {
      // 实际项目中应该调用后端API
      // const res = await this.request('/api/auth/send-code', {
      //   method: 'POST',
      //   data: { phone }
      // });
      
      // 模拟发送验证码
      console.log('发送验证码到:', phone);
      
      // 模拟延迟
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return {
        success: true,
        message: '验证码已发送'
      };
    } catch (error) {
      console.error('发送验证码失败:', error);
      throw error;
    }
  }

  // 账号密码注册
  async register(username, password, role, additionalInfo = {}) {
    try {
      // 检查用户名是否已存在
      const existingUsers = wx.getStorageSync('all_users') || [];
      const userExists = existingUsers.find(u => u.username === username);
      
      if (userExists) {
        throw new Error('用户名已存在');
      }

      // 实际项目中应该调用后端API
      // const res = await this.request('/api/auth/register', {
      //   method: 'POST',
      //   data: { username, password, role, ...additionalInfo }
      // });

      console.log('注册用户:', { username, role, additionalInfo });
      
      await new Promise(resolve => setTimeout(resolve, 1000));

      // 创建新用户
      const newUser = {
        id: 'user_' + Date.now(),
        username: username,
        password: password, // 实际项目中应该加密
        role: role, // 角色固定，不可更改
        nickname: role === 'farmer' ? additionalInfo.farmName || '农场主' : username,
        avatar: '/images/default-avatar.png',
        farmName: role === 'farmer' ? additionalInfo.farmName : null,
        farmAddress: role === 'farmer' ? additionalInfo.farmAddress : null,
        createdAt: new Date().toISOString()
      };

      // 保存到用户列表
      existingUsers.push(newUser);
      wx.setStorageSync('all_users', existingUsers);

      const mockData = {
        token: 'token_' + newUser.id,
        userInfo: newUser
      };

      // 保存token和用户信息
      this.token = mockData.token;
      this.userInfo = mockData.userInfo;
      
      wx.setStorageSync('auth_token', this.token);
      wx.setStorageSync('user_info', this.userInfo);

      return {
        success: true,
        data: mockData
      };
    } catch (error) {
      console.error('注册失败:', error);
      throw error;
    }
  }

  // 账号密码登录
  async login(username, password) {
    try {
      // 实际项目中应该调用后端API
      // const res = await this.request('/api/auth/login', {
      //   method: 'POST',
      //   data: { username, password }
      // });

      console.log('登录用户:', username);
      
      await new Promise(resolve => setTimeout(resolve, 1000));

      // 从本地用户列表查找
      const allUsers = wx.getStorageSync('all_users') || [];
      const user = allUsers.find(u => u.username === username && u.password === password);
      
      if (!user) {
        throw new Error('用户名或密码错误');
      }

      const mockData = {
        token: 'token_' + user.id,
        userInfo: user
      };

      // 保存token和用户信息
      this.token = mockData.token;
      this.userInfo = mockData.userInfo;
      
      wx.setStorageSync('auth_token', this.token);
      wx.setStorageSync('user_info', this.userInfo);

      return {
        success: true,
        data: mockData
      };
    } catch (error) {
      console.error('登录失败:', error);
      throw error;
    }
  }

  // 微信授权登录
  async wxLogin() {
    try {
      // 获取微信登录code
      const loginRes = await new Promise((resolve, reject) => {
        wx.login({
          success: resolve,
          fail: reject
        });
      });

      // 实际项目中应该将code发送到后端
      // const res = await this.request('/api/auth/wx-login', {
      //   method: 'POST',
      //   data: { code: loginRes.code }
      // });

      // 模拟微信登录
      console.log('微信登录 code:', loginRes.code);
      
      await new Promise(resolve => setTimeout(resolve, 1000));

      // 检查是否已有用户信息
      const existingUser = wx.getStorageSync('user_info');
      
      if (existingUser) {
        this.token = 'mock_token_' + Date.now();
        this.userInfo = existingUser;
        
        wx.setStorageSync('auth_token', this.token);
        
        return {
          success: true,
          needRegister: false,
          data: { token: this.token, userInfo: this.userInfo }
        };
      } else {
        // 需要注册
        return {
          success: true,
          needRegister: true,
          openid: 'mock_openid_' + Date.now()
        };
      }
    } catch (error) {
      console.error('微信登录失败:', error);
      throw error;
    }
  }

  // 退出登录
  logout() {
    this.token = null;
    this.userInfo = null;
    
    try {
      wx.removeStorageSync('auth_token');
      wx.removeStorageSync('user_info');
    } catch (e) {
      console.error('清除登录信息失败:', e);
    }
  }

  // 更新用户信息
  updateUserInfo(newInfo) {
    this.userInfo = {
      ...this.userInfo,
      ...newInfo
    };
    
    try {
      wx.setStorageSync('user_info', this.userInfo);
    } catch (e) {
      console.error('更新用户信息失败:', e);
    }
  }

  // HTTP请求封装
  async request(url, options = {}) {
    const header = {
      'Content-Type': 'application/json',
      ...options.header
    };

    // 添加token
    if (this.token) {
      header['Authorization'] = `Bearer ${this.token}`;
    }

    return new Promise((resolve, reject) => {
      wx.request({
        url: API_BASE_URL + url,
        method: options.method || 'GET',
        data: options.data,
        header: header,
        success: (res) => {
          if (res.statusCode === 200) {
            resolve(res.data);
          } else if (res.statusCode === 401) {
            // token过期，清除登录信息
            this.logout();
            wx.reLaunch({
              url: '/pages/auth/login/login'
            });
            reject(new Error('登录已过期'));
          } else {
            reject(new Error(res.data.message || '请求失败'));
          }
        },
        fail: reject
      });
    });
  }
}

// 导出单例
const authManager = new AuthManager();

module.exports = {
  authManager
};
