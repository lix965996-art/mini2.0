// pages/login/login.ts
// 登录页面 - 支持角色选择

const roleManager = require('../../utils/roleManager').roleManager;
const ROLE_TYPES = require('../../utils/roleManager').ROLE_TYPES;

Page({
  data: {
    selectedRole: ROLE_TYPES.CONSUMER,
    roles: [
      {
        type: ROLE_TYPES.CONSUMER,
        name: '消费者',
        icon: '🛒',
        desc: '购买农产品，预约农场体验',
        color: '#4CAF50'
      },
      {
        type: ROLE_TYPES.FARMER,
        name: '农民',
        icon: '🌾',
        desc: '管理农场，处理订单和任务',
        color: '#34C759'
      }
    ]
  },

  onLoad() {
    // 检查是否已登录
    const currentRole = roleManager.getCurrentRole();
    if (currentRole) {
      this.redirectToHome(currentRole);
    }
  },

  // 选择角色
  selectRole(e: any) {
    const role = e.currentTarget.dataset.role;
    this.setData({
      selectedRole: role
    });
  },

  // 微信登录
  handleWxLogin() {
    const selectedRole = this.data.selectedRole;

    wx.showLoading({
      title: '登录中...',
      mask: true
    });

    // 调用微信登录
    wx.login({
      success: (res) => {
        console.log('微信登录成功，code:', res.code);
        
        // 这里应该将 code 发送到后端换取 session_key 和 openid
        // 暂时使用模拟登录
        this.mockLogin(res.code, selectedRole);
      },
      fail: (err) => {
        wx.hideLoading();
        console.error('微信登录失败:', err);
        wx.showToast({
          title: '登录失败，请重试',
          icon: 'none'
        });
      }
    });
  },

  // 模拟登录（实际项目中应该调用后端接口）
  mockLogin(code: string, role: string) {
    setTimeout(() => {
      wx.hideLoading();

      // 保存角色
      roleManager.setCurrentRole(role);

      // 保存用户信息
      const userInfo = {
        openid: 'mock_openid_' + Date.now(),
        nickname: role === ROLE_TYPES.CONSUMER ? '游客用户' : '张师傅',
        role: role,
        farmerName: role === ROLE_TYPES.FARMER ? '张师傅' : undefined,
        farmName: role === ROLE_TYPES.FARMER ? '阳光生态农场' : undefined
      };
      roleManager.setUserInfo(userInfo);

      wx.showToast({
        title: '登录成功',
        icon: 'success',
        duration: 1500
      });

      // 延迟跳转，让用户看到成功提示
      setTimeout(() => {
        this.redirectToHome(role);
      }, 1500);
    }, 1000);
  },

  // 跳转到对应角色的首页
  redirectToHome(role: string) {
    if (role === ROLE_TYPES.CONSUMER) {
      wx.reLaunch({
        url: '/pages/index/index'
      });
    } else if (role === ROLE_TYPES.FARMER) {
      wx.reLaunch({
        url: '/pages/farmer/work/work'
      });
    }
  }
})
