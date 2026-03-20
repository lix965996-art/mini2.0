// pages/farmer/me/me.ts
const { authManager } = require('../../../utils/auth');

Page({
  data: {
    userInfo: {
      name: '张师傅',
      phone: '138****8888',
      farmName: '阳光生态农场',
      avatar: '/images/default-avatar.png'
    },
    menuList: [
      {
        id: 'income',
        icon: '💰',
        title: '收入统计',
        desc: '查看收入明细'
      },
      {
        id: 'settings',
        icon: '⚙️',
        title: '设置',
        desc: '账号与系统设置'
      },
      {
        id: 'help',
        icon: '❓',
        title: '帮助中心',
        desc: '使用帮助与反馈'
      }
    ]
  },

  onLoad() {
    this.loadUserInfo();
  },

  // 加载用户信息
  loadUserInfo() {
    const userInfo = authManager.getUserInfo();
    if (userInfo) {
      this.setData({
        userInfo: {
          ...this.data.userInfo,
          ...userInfo
        }
      });
    }
  },

  // 处理菜单点击
  handleMenuClick(e: any) {
    const menuId = e.currentTarget.dataset.id;
    console.log('菜单ID:', menuId);

    switch(menuId) {
      case 'income':
        wx.showToast({
          title: '功能开发中: 收入统计',
          icon: 'none'
        });
        break;
      case 'settings':
        wx.showToast({
          title: '功能开发中: 设置',
          icon: 'none'
        });
        break;
      case 'help':
        wx.showToast({
          title: '功能开发中: 帮助中心',
          icon: 'none'
        });
        break;
    }
  },

  // 退出登录
  handleLogout() {
    wx.showModal({
      title: '退出登录',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          authManager.logout();
          wx.reLaunch({
            url: '/pages/auth/login/login'
          });
        }
      }
    });
  }
})
