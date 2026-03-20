// pages/group-buy/dashboard/dashboard.ts
import mockData = require('../../../utils/mockData');

Page({
  data: {
    // 布局参数
    statusBarHeight: 20,
    headerHeight: 64,
    
    // 团购数据
    farmName: '',
    totalWeight: 0,
    totalProfit: '0.00',
    totalCost: '0.00',
    status: '进行中',
    
    // 订单数据
    orderList: [] as any[],
    pendingCount: 0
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

    // 2. 初始化数据
    // 实际场景中这里应该根据团购ID从后端拉取数据
    // 这里使用模拟数据生成订单
    
    const farmId = options.farmId;
    const price = parseFloat(options.price || '5.00');
    const profitPerUnit = parseFloat(options.profit || '1.00');
    const farmPrice = price - profitPerUnit;
    
    const farm = mockData.getFarmById(farmId || 'farm1');
    const farmName = farm ? (farm.farmName || farm.farmerName) : '未知农场';
    
    // 模拟 5 个邻居订单
    const mockOrders = [
      { id: 1, name: '李阿姨', avatar: '/images/default-avatar.png', weight: 10, amount: (10 * price).toFixed(2), status: 'pending' },
      { id: 2, name: '张叔叔', avatar: '/images/default-avatar.png', weight: 20, amount: (20 * price).toFixed(2), status: 'pending' },
      { id: 3, name: '小王', avatar: '/images/default-avatar.png', weight: 5, amount: (5 * price).toFixed(2), status: 'picked' },
      { id: 4, name: '赵姐', avatar: '/images/default-avatar.png', weight: 15, amount: (15 * price).toFixed(2), status: 'pending' },
      { id: 5, name: '钱大爷', avatar: '/images/default-avatar.png', weight: 30, amount: (30 * price).toFixed(2), status: 'pending' }
    ];
    
    this.calculateStats(mockOrders, farmPrice, profitPerUnit, farmName);
  },

  // 计算统计数据
  calculateStats(orders: any[], farmPrice: number, profitPerUnit: number, farmName: string) {
    let totalWeight = 0;
    let pendingCount = 0;
    
    orders.forEach(order => {
      totalWeight += order.weight;
      if (order.status === 'pending') {
        pendingCount++;
      }
    });
    
    const totalProfit = (totalWeight * profitPerUnit).toFixed(2);
    const totalCost = (totalWeight * farmPrice).toFixed(2);
    
    this.setData({
      orderList: orders,
      totalWeight,
      totalProfit,
      totalCost,
      pendingCount,
      farmName
    });
  },

  // 返回首页
  goBack() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  },

  // 确认取货
  togglePickup(e: any) {
    const id = e.currentTarget.dataset.id;
    const orders = this.data.orderList.map(order => {
      if (order.id === id && order.status === 'pending') {
        return { ...order, status: 'picked' };
      }
      return order;
    });
    
    // 重新计算待取数量
    const pendingCount = orders.filter(o => o.status === 'pending').length;
    
    this.setData({
      orderList: orders,
      pendingCount
    });
    
    wx.showToast({
      title: '操作成功',
      icon: 'none'
    });
  },

  // 出示二维码 (模拟)
  showQRCode() {
    wx.showToast({
      title: '请向农户出示二维码',
      icon: 'none'
    });
    // 实际场景弹出二维码图片预览
  },

  // 分享
  onShareAppMessage() {
    return {
      title: `我在${this.data.farmName}发现好货，快来一起拼单！`,
      path: '/pages/group-buy/join/join' // 应该是 join 页面
    };
  }
});
