// pages/auth/register/register.ts
const { authManager } = require('../../../utils/auth');

Page({
  data: {
    username: '',
    password: '',
    confirmPassword: '',
    role: 'consumer',
    farmName: '',
    farmAddress: '',
    showFarmerInfo: false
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

  // 确认密码输入
  onConfirmPasswordInput(e: any) {
    this.setData({
      confirmPassword: e.detail.value
    });
  },

  // 农场名称输入
  onFarmNameInput(e: any) {
    this.setData({
      farmName: e.detail.value
    });
  },

  // 农场地址输入
  onFarmAddressInput(e: any) {
    this.setData({
      farmAddress: e.detail.value
    });
  },

  // 选择角色
  selectRole(e: any) {
    const role = e.currentTarget.dataset.role;
    this.setData({
      role: role,
      showFarmerInfo: role === 'farmer'
    });
  },


  // 注册
  async handleRegister() {
    const { username, password, confirmPassword, role, farmName, farmAddress } = this.data;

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

    if (password !== confirmPassword) {
      wx.showToast({
        title: '两次密码不一致',
        icon: 'none'
      });
      return;
    }

    // 农场信息可选，不强制要求

    try {
      wx.showLoading({ title: '注册中...' });

      const additionalInfo = role === 'farmer' ? { 
        farmName: farmName || '我的农场',
        farmAddress: farmAddress || '未设置' 
      } : {};
      const result = await authManager.register(username, password, role, additionalInfo);

      wx.hideLoading();

      if (result.success) {
        wx.showToast({
          title: '注册成功',
          icon: 'success'
        });

        setTimeout(() => {
          this.redirectToHome();
        }, 1500);
      }
    } catch (error) {
      wx.hideLoading();
      wx.showToast({
        title: '注册失败，请重试',
        icon: 'none'
      });
    }
  },

  // 跳转到登录页面
  goToLogin() {
    wx.navigateBack();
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
