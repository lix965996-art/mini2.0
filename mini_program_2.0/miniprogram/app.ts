// app.ts
// 导入模拟数据和地图服务
import mockData = require('./utils/mockData');
import mapService = require('./utils/mapService');

interface GlobalDataType {
  userInfo: any | null;
  locationInfo: {
    latitude: number;
    longitude: number;
  } | null;
  farmList: any[];
  reservations: any[];
  payments: any[];
}

App<IAppOption>({
  globalData: {
    userInfo: null,
    locationInfo: null,
    farmList: [],
    reservations: [],
    payments: []
  } as GlobalDataType,

  onLaunch() {
    // 加载模拟数据
    this.loadMockData();
    
    // 获取用户位置
    this.getUserLocation();

    // 用户登录
    wx.login({
      success: res => {
        console.log('微信登录成功，code:', res.code);
        // 后续会发送 res.code 到后台换取 openId, sessionKey
        // 目前使用模拟数据，直接加载用户信息
        this.loadUserInfo();
      },
      fail: err => {
        console.error('微信登录失败:', err);
      }
    });
  },
  
  // 加载模拟数据
  loadMockData() {
    const globalData = this.globalData as GlobalDataType;
    globalData.farmList = mockData.farmList;
    globalData.reservations = mockData.reservations;
    globalData.payments = mockData.payments;
    console.log('模拟数据加载完成');
  },
  
  // 获取用户位置
  async getUserLocation() {
    try {
      const location = await mapService.getCurrentLocation();
      const globalData = this.globalData as GlobalDataType;
      globalData.locationInfo = {
        latitude: location.latitude,
        longitude: location.longitude
      };
      console.log('获取位置成功:', globalData.locationInfo);
      
      // 计算农场距离
      if (globalData.farmList.length > 0) {
        globalData.farmList = mapService.calculateFarmDistance(
          globalData.farmList,
          globalData.locationInfo
        );
      }
    } catch (error) {
      console.error('获取位置失败:', error);
    }
  },
  
  // 加载用户信息（模拟）
  loadUserInfo() {
    const globalData = this.globalData as GlobalDataType;
    globalData.userInfo = mockData.userData;
    console.log('用户信息加载完成:', globalData.userInfo);
  }
})