// pages/auth/login/login.ts
const { authManager } = require('../../../utils/auth');

Page({
  data: {
    username: '',
    password: ''
  },

  onLoad() {
    // 检查是否已登录
    if (authManager.isLoggedIn()) {
      this.redirectToHome();
    }
  },

  // 用户名输入
  onUsernameInput(e: any) {
    this.setData({
      username: e.detail.value
    });
  },

  // 密码输入
  onPasswordInput(e: any) {
    this.setData({
      password: e.detail.value
    });
  },


  // 登录
  async handleLogin() {
    const { username, password } = this.data;

    // 验证
    if (!username || username.trim() === '') {
      wx.showToast({
        title: '请输入用户名',
        icon: 'none'
      });
      return;
    }

    if (!password || password.length < 6) {
      wx.showToast({
        title: '密码至少6位',
        icon: 'none'
      });
      return;
    }

    try {
      wx.showLoading({ title: '登录中...' });

      const result = await authManager.login(username, password);

      wx.hideLoading();

      if (result.success) {
        wx.showToast({
          title: '登录成功',
          icon: 'success'
        });

        setTimeout(() => {
          this.redirectToHome();
        }, 1500);
      }
    } catch (error) {
      wx.hideLoading();
      wx.showToast({
        title: '登录失败，请重试',
        icon: 'none'
      });
    }
  },

  // 跳转到注册页面
  goToRegister() {
    wx.navigateTo({
      url: '/pages/auth/register/register'
    });
  },

  // 跳转到首页
  redirectToHome() {
    const role = authManager.getUserRole();
    
    if (role === 'farmer') {
      wx.reLaunch({
        url: '/pages/farmer/work/work'
      });
    } else {
      wx.reLaunch({
        url: '/pages/index/index'
      });
    }
  }
})
