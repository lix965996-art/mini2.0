// pages/farmer/orders/orders.ts
// 农民端 - 订单管理页面

Page({
  data: {
    stats: {
      pending: 12,
      completed: 45,
      refunded: 3
    },
    orderList: [
      {
        id: 'ORD20231216001',
        customerName: '李女士',
        products: '有机蔬菜礼盒 x2',
        amount: '128.00',
        status: 'pending',
        statusText: '待核销',
        statusClass: 'tag-warning',
        time: '2023-12-16 10:30'
      },
      {
        id: 'ORD20231216002',
        customerName: '王先生',
        products: '新鲜水果套餐 x1',
        amount: '88.00',
        status: 'pending',
        statusText: '待核销',
        statusClass: 'tag-warning',
        time: '2023-12-16 11:15'
      },
      {
        id: 'ORD20231215001',
        customerName: '张女士',
        products: '农家土鸡蛋 x3',
        amount: '156.00',
        status: 'completed',
        statusText: '已完成',
        statusClass: 'tag-success',
        time: '2023-12-15 14:20'
      }
    ]
  },

  onLoad() {
    this.loadOrders();
  },

  // 加载订单列表
  loadOrders() {
    // 这里可以从后端获取订单数据
    console.log('加载订单列表');
  },

  // 库存管理
  handleInventory() {
    wx.showToast({
      title: '功能开发中: 库存管理',
      icon: 'none'
    });
  },

  // 扫码核销
  handleScan() {
    wx.scanCode({
      success: (res) => {
        console.log('扫码结果:', res);
        this.verifyOrder(res.result);
      },
      fail: (err) => {
        console.error('扫码失败:', err);
      }
    });
  },

  // 核销订单
  verifyOrder(orderCode: string) {
    wx.showModal({
      title: '确认核销',
      content: `确认核销订单 ${orderCode}？`,
      success: (res) => {
        if (res.confirm) {
          wx.showToast({
            title: '核销成功',
            icon: 'success'
          });
          // 刷新订单列表
          this.loadOrders();
        }
      }
    });
  },

  // 查看订单详情
  handleOrderClick(e: any) {
    const orderId = e.currentTarget.dataset.id;
    console.log('订单ID:', orderId);
    
    wx.showToast({
      title: '查看订单详情',
      icon: 'none'
    });
  },

  // 查看全部订单
  viewAllOrders() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    });
  }
})
