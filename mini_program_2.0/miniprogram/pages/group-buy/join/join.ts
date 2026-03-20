// pages/group-buy/join/join.ts
import mockData = require('../../../utils/mockData');

Page({
  data: {
    // 布局参数
    statusBarHeight: 20,
    headerHeight: 64,
    
    // 团购信息
    farm: null as any,
    initiatorName: '李阿姨',
    message: '邻居们，这家苹果特别甜，我周六去拉，一起拼单吧！',
    price: '4.50',
    
    // 订购信息
    quantity: 5,
    totalAmount: '22.50'
  },

  onLoad(options) {
    // 1. 设置布局
    const systemInfo = wx.getSystemInfoSync();
    const menuButtonInfo = wx.getMenuButtonBoundingClientRect();
    const statusBarHeight = systemInfo.statusBarHeight;
    const navBarHeight = (menuButtonInfo.top - statusBarHeight) * 2 + menuButtonInfo.height;
    
    this.setData({
      statusBarHeight,
      headerHeight: statusBarHeight + navBarHeight
    });

    // 2. 加载数据
    // 实际场景应通过 options.groupBuyId 获取团购信息
    const farmId = options.farmId || 'farm1';
    const farm = mockData.getFarmById(farmId);
    
    if (farm) {
      this.setData({
        farm,
        price: (farm.price + 1).toFixed(2) // 模拟团购价
      });
      this.calculateTotal();
    }
  },

  // 返回首页
  goBack() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  },

  // 增加数量
  increaseQuantity() {
    this.setData({
      quantity: this.data.quantity + 1
    });
    this.calculateTotal();
  },

  // 减少数量
  decreaseQuantity() {
    if (this.data.quantity > 1) {
      this.setData({
        quantity: this.data.quantity - 1
      });
      this.calculateTotal();
    }
  },

  // 输入数量
  onQuantityInput(e: any) {
    let val = parseInt(e.detail.value);
    if (isNaN(val) || val < 1) val = 1;
    this.setData({
      quantity: val
    });
    this.calculateTotal();
  },

  // 计算总价
  calculateTotal() {
    const total = (this.data.quantity * parseFloat(this.data.price)).toFixed(2);
    this.setData({
      totalAmount: total
    });
  },

  // 参与团购
  joinGroupBuy() {
    wx.showLoading({ title: '提交中...' });
    
    setTimeout(() => {
      wx.hideLoading();
      
      wx.showToast({
        title: '参团成功',
        icon: 'success'
      });
      
      // 模拟支付成功后跳转到首页或订单页
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/index/index'
        });
      }, 1500);
    }, 1000);
  }
});
