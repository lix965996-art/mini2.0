// 数据互通模块
// 实现消费者和农民端数据同步

class DataSync {
  constructor() {
    this.init();
  }

  init() {
    // 初始化全局数据存储
    this.initGlobalData();
  }

  // 初始化全局数据结构
  initGlobalData() {
    try {
      const globalData = wx.getStorageSync('global_data') || {
        orders: [],      // 所有订单
        products: [],    // 所有商品
        farms: [],       // 所有农场
        reservations: [] // 所有预约
      };
      wx.setStorageSync('global_data', globalData);
    } catch (e) {
      console.error('初始化全局数据失败:', e);
    }
  }

  // 创建订单（消费者端调用）
  createOrder(orderData) {
    try {
      const globalData = wx.getStorageSync('global_data') || {};
      const orders = globalData.orders || [];

      const newOrder = {
        id: 'ORD' + Date.now(),
        ...orderData,
        status: 'pending',
        createdAt: new Date().toISOString()
      };

      orders.push(newOrder);
      globalData.orders = orders;
      wx.setStorageSync('global_data', globalData);

      return newOrder;
    } catch (e) {
      console.error('创建订单失败:', e);
      throw e;
    }
  }

  // 获取订单列表
  getOrders(filter = {}) {
    try {
      const globalData = wx.getStorageSync('global_data') || {};
      let orders = globalData.orders || [];

      // 根据过滤条件筛选
      if (filter.userId) {
        orders = orders.filter(o => o.userId === filter.userId);
      }
      if (filter.farmerId) {
        orders = orders.filter(o => o.farmerId === filter.farmerId);
      }
      if (filter.status) {
        orders = orders.filter(o => o.status === filter.status);
      }

      return orders;
    } catch (e) {
      console.error('获取订单失败:', e);
      return [];
    }
  }

  // 更新订单状态（农民端调用）
  updateOrderStatus(orderId, status) {
    try {
      const globalData = wx.getStorageSync('global_data') || {};
      const orders = globalData.orders || [];

      const orderIndex = orders.findIndex(o => o.id === orderId);
      if (orderIndex !== -1) {
        orders[orderIndex].status = status;
        orders[orderIndex].updatedAt = new Date().toISOString();
        
        globalData.orders = orders;
        wx.setStorageSync('global_data', globalData);

        return orders[orderIndex];
      }

      throw new Error('订单不存在');
    } catch (e) {
      console.error('更新订单状态失败:', e);
      throw e;
    }
  }

  // 创建预约（消费者端调用）
  createReservation(reservationData) {
    try {
      const globalData = wx.getStorageSync('global_data') || {};
      const reservations = globalData.reservations || [];

      const newReservation = {
        id: 'RES' + Date.now(),
        ...reservationData,
        status: 'pending',
        createdAt: new Date().toISOString()
      };

      reservations.push(newReservation);
      globalData.reservations = reservations;
      wx.setStorageSync('global_data', globalData);

      return newReservation;
    } catch (e) {
      console.error('创建预约失败:', e);
      throw e;
    }
  }

  // 获取预约列表
  getReservations(filter = {}) {
    try {
      const globalData = wx.getStorageSync('global_data') || {};
      let reservations = globalData.reservations || [];

      if (filter.userId) {
        reservations = reservations.filter(r => r.userId === filter.userId);
      }
      if (filter.farmerId) {
        reservations = reservations.filter(r => r.farmerId === filter.farmerId);
      }

      return reservations;
    } catch (e) {
      console.error('获取预约失败:', e);
      return [];
    }
  }

  // 获取农场信息（供消费者端使用）
  getFarmInfo(farmerId) {
    try {
      const allUsers = wx.getStorageSync('all_users') || [];
      const farmer = allUsers.find(u => u.id === farmerId && u.role === 'farmer');
      
      if (farmer) {
        return {
          id: farmer.id,
          farmName: farmer.farmName,
          farmAddress: farmer.farmAddress,
          nickname: farmer.nickname
        };
      }

      return null;
    } catch (e) {
      console.error('获取农场信息失败:', e);
      return null;
    }
  }

  // 获取所有农场列表（供消费者端使用）
  getAllFarms() {
    try {
      const allUsers = wx.getStorageSync('all_users') || [];
      const farmers = allUsers.filter(u => u.role === 'farmer');
      
      return farmers.map(f => ({
        id: f.id,
        farmName: f.farmName,
        farmAddress: f.farmAddress,
        nickname: f.nickname
      }));
    } catch (e) {
      console.error('获取农场列表失败:', e);
      return [];
    }
  }

  // 清除所有数据
  clearAll() {
    try {
      wx.removeStorageSync('global_data');
      this.initGlobalData();
    } catch (e) {
      console.error('清除数据失败:', e);
    }
  }
}

// 导出单例
const dataSync = new DataSync();

module.exports = {
  dataSync
};
