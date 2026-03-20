// pages/farmer/work/work.ts
const { authManager } = require('../../../utils/auth');

Page({
  data: {
    userInfo: null as any,
    todayStats: {
      revenue: '2,580',
      orders: 23,
      pending: 5,
      completed: 18
    },
    weatherInfo: {
      temp: '22',
      condition: '晴',
      humidity: '65%',
      wind: '东南风2级'
    },
    quickActions: [
      { id: 'scan', icon: '📱', text: '扫码核销', color: '#007AFF' },
      { id: 'crops', icon: '🌾', text: '作物管理', color: '#34C759' },
      { id: 'inventory', icon: '📦', text: '库存管理', color: '#FF9500' },
      { id: 'finance', icon: '💰', text: '财务统计', color: '#FF3B30' }
    ],
    recentOrders: [
      {
        id: 'ORD001',
        customer: '李女士',
        product: '有机蔬菜礼盒',
        amount: '128',
        time: '10分钟前',
        status: 'pending'
      },
      {
        id: 'ORD002',
        customer: '王先生',
        product: '新鲜水果套餐',
        amount: '88',
        time: '25分钟前',
        status: 'pending'
      },
      {
        id: 'ORD003',
        customer: '张女士',
        product: '农家土鸡蛋',
        amount: '56',
        time: '1小时前',
        status: 'completed'
      }
    ],
    farmTasks: [
      {
        id: 1,
        title: '浇水施肥',
        area: 'A区菜地',
        deadline: '14:00',
        priority: 'high'
      },
      {
        id: 2,
        title: '收割采摘',
        area: 'B区大棚',
        deadline: '16:00',
        priority: 'medium'
      }
    ]
  },

  onLoad() {
    this.loadUserInfo();
    this.loadTodayData();
    this.loadWeatherInfo();
  },

  onShow() {
    this.loadTodayData();
  },

  loadUserInfo() {
    const userInfo = authManager.getUserInfo();
    if (userInfo) {
      this.setData({ userInfo });
    }
  },

  loadTodayData() {
    // 实际项目中从后端获取
    console.log('加载今日数据');
  },

  loadWeatherInfo() {
    // 实际项目中调用天气API
    console.log('加载天气信息');
  },

  handleAction(e: any) {
    const type = e.currentTarget.dataset.type;

    switch(type) {
      case 'scan':
        wx.scanCode({
          success: (res) => {
            this.verifyOrder(res.result);
          }
        });
        break;
      case 'crops':
        wx.navigateTo({
          url: '/pages/farmer/crops/crops'
        });
        break;
      case 'inventory':
        wx.navigateTo({
          url: '/pages/farmer/inventory/inventory'
        });
        break;
      case 'finance':
        wx.navigateTo({
          url: '/pages/farmer/finance/finance'
        });
        break;
    }
  },

  verifyOrder(code: string) {
    wx.showModal({
      title: '确认核销',
      content: `订单号: ${code}`,
      success: (res) => {
        if (res.confirm) {
          wx.showToast({
            title: '核销成功',
            icon: 'success'
          });
          this.loadTodayData();
        }
      }
    });
  },

  viewOrder(e: any) {
    const orderId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/farmer/order-detail/order-detail?id=${orderId}`
    });
  },

  viewAllOrders() {
    wx.switchTab({
      url: '/pages/farmer/orders/orders'
    });
  },

  handleTask(e: any) {
    const taskId = e.currentTarget.dataset.id;
    wx.showModal({
      title: '完成任务',
      content: '确认完成该任务？',
      success: (res) => {
        if (res.confirm) {
          wx.showToast({
            title: '任务已完成',
            icon: 'success'
          });
        }
      }
    });
  },

  // 退出登录
  handleLogout() {
    wx.showModal({
      title: '退出登录',
      content: '退出后可以切换到其他账号',
      confirmText: '退出',
      cancelText: '取消',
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
