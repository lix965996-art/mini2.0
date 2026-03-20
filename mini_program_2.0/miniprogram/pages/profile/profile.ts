// pages/profile/profile.ts
// 帮帮农 C2F 直提模式小程序 - 个人中心页面

// 导入工具类
import mockData = require('../../utils/mockData');
const { roleManager, ROLE_TYPES } = require('../../utils/roleManager');

// 获取应用实例
const app = getApp<IAppOption>();

Page({
  data: {
    // 用户信息
    userInfo: null as any,
    
    // 预约记录
    reservations: [] as any[],
    
    // 访问历史
    visitHistory: [] as any[],
    
    // 环保数据
    carbonReduction: '0.0',
    fuelSaving: '0.0',
    nextMedalNeed: '0.0',
    nextMedalProgress: 0,
    
    // 车牌号管理
    showAddCarDialog: false,
    newCarNumber: ''
  },

  // 生命周期函数--监听页面加载
  onLoad() {
    this.loadUserData();
    this.loadReservations();
    this.calculateEnvironmentalContribution();
  },
  
  // 生命周期函数--监听页面显示
  onShow() {
    // 每次页面显示时刷新数据
    this.loadUserData();
    this.loadReservations();
  },

  // 加载用户数据
  loadUserData() {
    try {
      // 从全局获取用户信息
      const userInfo = app.globalData.userInfo || mockData.userData;
      
      // 获取访问历史
      const visitHistory = userInfo.visitHistory || [];
      
      // 为访问历史添加农场名称
      const historyWithFarmNames = visitHistory.map((history: any) => {
        const farm = mockData.getFarmById(history.farmId);
        return {
          ...history,
          farmName: farm ? farm.farmerName : '未知农场'
        };
      });
      
      this.setData({
        userInfo,
        visitHistory: historyWithFarmNames
      });
    } catch (error) {
      console.error('加载用户数据失败:', error);
    }
  },

  // 加载预约记录
  loadReservations() {
    try {
      // 获取用户ID
      const userId = this.data.userInfo ? this.data.userInfo.id : 'user001';
      
      // 获取用户预约
      const reservations = mockData.getReservationsByUserId(userId);
      
      this.setData({ reservations });
    } catch (error) {
      console.error('加载预约记录失败:', error);
    }
  },

  // 计算环保贡献
  calculateEnvironmentalContribution() {
    try {
      // 获取访问历史
      const visitHistory = this.data.visitHistory;
      
      // 计算减少的碳排放量 (模拟数据: 每公斤产品运输减少0.2kg碳排放)
      let totalWeight = 0;
      visitHistory.forEach((history: any) => {
        totalWeight += history.savings / 2; // 假设每公斤节省2元运费
      });
      
      const carbonReduction = (totalWeight * 0.2).toFixed(1);
      
      // 计算节省的燃油 (模拟数据: 每100kg产品节省1L燃油)
      const fuelSaving = (totalWeight / 100).toFixed(1);
      
      // 计算下一个勋章需求 (假设每20kg碳减排获得一枚新勋章)
      const currentReduction = parseFloat(carbonReduction);
      const medalThreshold = 20;
      const nextMedalTarget = Math.ceil(currentReduction / medalThreshold) * medalThreshold;
      const nextMedalNeed = (nextMedalTarget - currentReduction).toFixed(1);
      
      // 计算进度条
      const nextMedalProgress = ((currentReduction % medalThreshold) / medalThreshold) * 100;
      
      this.setData({
        carbonReduction,
        fuelSaving,
        nextMedalNeed,
        nextMedalProgress
      });
    } catch (error) {
      console.error('计算环保贡献失败:', error);
    }
  },

  // 跳转到农场详情
  goToFarmDetail(e: any) {
    const farmId = e.currentTarget.dataset.id;
    
    if (!farmId) return;
    
    wx.navigateTo({
      url: `/pages/detail/detail?id=${farmId}`
    });
  },

  // 跳转到勋章墙
  goToBadges() {
    wx.navigateTo({
      url: '/pages/gamification/badge/badge'
    });
  },

  // 跳转到全部预约
  goToAllReservations() {
    wx.navigateTo({
      url: '/pages/reservation/my-list/my-list'
    });
  },

  // 跳转到团购控制台
  goToGroupBuyDashboard() {
    // 实际场景应跳转到团购列表或最近的一个团购
    // 这里演示直接跳到控制台，传递模拟参数
    wx.navigateTo({
      url: '/pages/group-buy/dashboard/dashboard?farmId=farm1&price=4.5&profit=1.0'
    });
  },

  // 显示添加车牌号对话框
  showAddCarDialog() {
    this.setData({
      showAddCarDialog: true,
      newCarNumber: ''
    });
  },

  // 隐藏添加车牌号对话框
  hideAddCarDialog() {
    this.setData({
      showAddCarDialog: false
    });
  },

  // 阻止冒泡
  preventBubble() {
    // 阻止点击对话框内容时触发对话框关闭
    return;
  },

  // 车牌号输入
  onCarNumberInput(e: any) {
    this.setData({
      newCarNumber: e.detail.value
    });
  },

  // 确认添加车牌号
  confirmAddCarNumber() {
    const { newCarNumber, userInfo } = this.data;
    
    if (!newCarNumber || newCarNumber.trim() === '') {
      wx.showToast({
        title: '请输入车牌号',
        icon: 'none'
      });
      return;
    }

    // 检查重复
    if (userInfo.carNumbers.includes(newCarNumber)) {
      wx.showToast({
        title: '该车牌号已存在',
        icon: 'none'
      });
      return;
    }

    // 添加新车牌号
    const updatedCarNumbers = [...userInfo.carNumbers, newCarNumber];
    
    // 更新本地数据
    this.setData({
      'userInfo.carNumbers': updatedCarNumbers,
      showAddCarDialog: false,
      newCarNumber: ''
    });

    // 更新全局数据
    if (app.globalData.userInfo) {
      app.globalData.userInfo.carNumbers = updatedCarNumbers;
    }

    // 提示添加成功
    wx.showToast({
      title: '添加车牌号成功',
      icon: 'success'
    });
  },

  // 退出登录
  handleLogout() {
    wx.showModal({
      title: '退出登录',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          const { authManager } = require('../../utils/auth');
          authManager.logout();
          wx.reLaunch({
            url: '/pages/auth/login/login'
          });
        }
      }
    });
  },

  // 删除车牌号
  deleteCarNumber(e: any) {
    const index = e.currentTarget.dataset.index;
    const { userInfo } = this.data;
    
    wx.showModal({
      title: '删除确认',
      content: '确定要删除该车牌号吗？',
      success: (res) => {
        if (res.confirm) {
          // 删除车牌号
          const updatedCarNumbers = [...userInfo.carNumbers];
          updatedCarNumbers.splice(index, 1);
          
          // 更新本地数据
          this.setData({
            'userInfo.carNumbers': updatedCarNumbers
          });
          
          // 更新全局数据
          if (app.globalData.userInfo) {
            app.globalData.userInfo.carNumbers = updatedCarNumbers;
          }
          
          // 提示删除成功
          wx.showToast({
            title: '删除成功',
            icon: 'success'
          });
        }
      }
    });
  }
});
