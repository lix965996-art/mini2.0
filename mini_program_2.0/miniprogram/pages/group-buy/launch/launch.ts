// pages/group-buy/launch/launch.ts
import mockData = require('../../../utils/mockData');

Page({
  data: {
    // 布局参数
    statusBarHeight: 20,
    headerHeight: 64,
    
    // 农场数据
    farm: null as any,
    
    // 表单数据
    message: '',
    groupPrice: '',
    profit: '0.00',
    date: '',
    time: '14:00'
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

    // 2. 加载数据 (从上一页传递的ID或模拟数据)
    const farmId = options.farmId || 'farm1';
    const farm = mockData.getFarmById(farmId);
    
    if (farm) {
      // 默认团购价为原价+1元
      const defaultGroupPrice = (farm.price + 1).toFixed(2);
      
      // 设置日期为明天
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dateStr = `${tomorrow.getMonth() + 1}月${tomorrow.getDate()}日`;
      
      this.setData({
        farm,
        groupPrice: defaultGroupPrice,
        date: dateStr,
        profit: '1.00' // 默认利润
      });
    }
  },

  // 返回上一页
  goBack() {
    wx.navigateBack();
  },

  // 寄语输入
  onMessageInput(e: any) {
    this.setData({
      message: e.detail.value
    });
  },

  // 价格输入
  onPriceInput(e: any) {
    const val = parseFloat(e.detail.value);
    const farmPrice = this.data.farm.price;
    
    if (!isNaN(val)) {
      const profit = (val - farmPrice).toFixed(2);
      this.setData({
        groupPrice: e.detail.value,
        profit: profit > 0 ? profit : '0.00'
      });
    } else {
      this.setData({
        groupPrice: e.detail.value,
        profit: '0.00'
      });
    }
  },

  // 时间选择
  bindTimeChange(e: any) {
    this.setData({
      time: e.detail.value
    });
  },

  // 发起团购
  createGroupBuy() {
    if (!this.data.groupPrice) {
      wx.showToast({
        title: '请输入团购价格',
        icon: 'none'
      });
      return;
    }

    wx.showLoading({ title: '创建中...' });

    // 模拟API调用
    setTimeout(() => {
      wx.hideLoading();
      
      wx.showToast({
        title: '发起成功',
        icon: 'success'
      });

      // 跳转到团长控制台 (Dashboard)
      // 传递必要参数
      const params = `farmId=${this.data.farm.id}&price=${this.data.groupPrice}&profit=${this.data.profit}`;
      
      setTimeout(() => {
        wx.redirectTo({
          url: `/pages/group-buy/dashboard/dashboard?${params}`
        });
      }, 1500);
      
    }, 1000);
  }
});
