// pages/detail/detail.ts
// 帮帮农 C2F 直提模式小程序 - 农场详情页
// Task 3: 实现详情页与导航功能

// 导入工具类
import mapService = require('../../utils/mapService');
import mockData = require('../../utils/mockData');
import api = require('../../utils/api');

// 获取应用实例
const app = getApp<IAppOption>();

Page({
  data: {
    // 农场信息
    farm: null as any,
    
    // 页面加载状态
    isLoading: true,
    
    // 数据库原始ID（用于后端API）
    dbId: null as number | null,
    
    // 预计节省的快递费
    savingFee: 15,
    
    // 预计到达时间
    estimatedTime: '20-30分钟'
  },

  // 生命周期函数--监听页面加载
  onLoad(options) {
    // 获取农场ID
    const farmId = options.id;
    const dbId = options.dbId; // 数据库原始ID
    
    if (dbId) {
      // 优先使用数据库ID从后端获取
      this.loadFarmFromApi(parseInt(dbId));
    } else if (farmId) {
      this.loadFarmDetail(farmId);
    } else {
      this.showError('缺少农场ID');
    }
  },

  // 从后端API加载农场详情
  async loadFarmFromApi(dbId: number) {
    try {
      wx.showLoading({
        title: '加载中',
        mask: true
      });

      const farm = await api.getFarmDetail(dbId);

      if (farm) {
        // 更新农场距离
        this.updateFarmDistance(farm);
        
        // 计算预计到达时间
        this.calculateEstimatedTime(farm);

        this.setData({
          farm,
          dbId,
          isLoading: false
        });

        wx.hideLoading();
      } else {
        // 后端获取失败，尝试从模拟数据获取
        console.log('后端获取失败，尝试模拟数据');
        this.loadFarmDetail(`farm${String(dbId).padStart(3, '0')}`);
      }
    } catch (error) {
      console.error('从后端获取农场详情失败:', error);
      // 回退到模拟数据
      this.loadFarmDetail(`farm${String(dbId).padStart(3, '0')}`);
    }
  },

  // 加载农场详情（从模拟数据）
  loadFarmDetail(farmId: string) {
    try {
      wx.showLoading({
        title: '加载中',
        mask: true
      });

      // 从模拟数据中获取农场信息
      const farm = mockData.getFarmById(farmId);

      if (farm) {
        // 更新农场距离
        this.updateFarmDistance(farm);
        
        // 计算预计到达时间
        this.calculateEstimatedTime(farm);

        this.setData({
          farm,
          isLoading: false
        });

        wx.hideLoading();
      } else {
        this.showError('未找到农场信息');
        wx.hideLoading();
      }
    } catch (error) {
      console.error('加载农场详情失败:', error);
      this.showError('加载失败');
      wx.hideLoading();
    }
  },

  // 更新农场距离
  async updateFarmDistance(farm: any) {
    try {
      // 获取农场经纬度（兼容两种格式）
      const farmLat = farm.location ? farm.location.latitude : farm.latitude;
      const farmLng = farm.location ? farm.location.longitude : farm.longitude;
      
      if (!farmLat || !farmLng) {
        console.warn('农场缺少经纬度信息');
        return;
      }
      
      // 先使用已有的位置信息
      if (app.globalData.locationInfo) {
        const { latitude, longitude } = app.globalData.locationInfo;
        const distance = mapService.calculateDistance(
          latitude, 
          longitude, 
          farmLat,
          farmLng
        );

        farm.distance = parseFloat(distance);
        farm.distanceText = mapService.formatDistance(distance);
        
        // 更新页面
        if (this.data.farm) {
          this.setData({
            'farm.distance': farm.distance,
            'farm.distanceText': farm.distanceText
          });
        }
      } else {
        // 如果没有位置信息，尝试获取
        try {
          const location = await mapService.getCurrentLocation();
          const distance = mapService.calculateDistance(
            location.latitude, 
            location.longitude, 
            farmLat,
            farmLng
          );

          farm.distance = parseFloat(distance);
          farm.distanceText = mapService.formatDistance(distance);
          
          // 更新页面
          if (this.data.farm) {
            this.setData({
              'farm.distance': farm.distance,
              'farm.distanceText': farm.distanceText
            });
          }
        } catch (err) {
          console.error('获取位置失败:', err);
        }
      }
    } catch (error) {
      console.error('更新农场距离失败:', error);
    }
  },
  
  // 计算预计到达时间
  calculateEstimatedTime(farm: any) {
    const distance = farm.distance || 10;
    let estimatedTime = '20-30分钟';
    
    if (distance < 5) {
      estimatedTime = '10-15分钟';
    } else if (distance < 10) {
      estimatedTime = '20-30分钟';
    } else if (distance < 20) {
      estimatedTime = '30-45分钟';
    } else {
      estimatedTime = '1小时以上';
    }
    
    this.setData({ estimatedTime });
  },

  /**
   * 一键导航 - 核心功能
   * 使用 wx.openLocation 打开地图，让用户跳转到外部地图APP进行导航
   */
  openLocation() {
    const { farm } = this.data;
    if (!farm) {
      wx.showToast({
        title: '无法获取农场位置',
        icon: 'none'
      });
      return;
    }

    // 获取农场经纬度（兼容两种格式）
    const latitude = farm.location ? farm.location.latitude : farm.latitude;
    const longitude = farm.location ? farm.location.longitude : farm.longitude;
    
    if (!latitude || !longitude || isNaN(latitude) || isNaN(longitude)) {
      wx.showToast({
        title: '农场位置信息不完整',
        icon: 'none'
      });
      return;
    }

    // 调用 wx.openLocation 打开地图
    // 用户可以选择高德地图、百度地图等进行导航
    wx.openLocation({
      latitude: latitude,           // 纬度，范围为-90~90，负数表示南纬
      longitude: longitude,         // 经度，范围为-180~180，负数表示西经
      scale: 18,                    // 缩放比例，范围5~18
      name: farm.farmName || farm.farmerName || '农场位置',  // 位置名称
      address: farm.address || '农场地址',  // 地址的详细说明
      success: () => {
        console.log('成功打开地图位置');
      },
      fail: (err) => {
        console.error('打开地图位置失败:', err);
        wx.showToast({
          title: '打开地图失败',
          icon: 'none'
        });
      }
    });
  },

  /**
   * 打电话给农户
   * 使用 wx.makePhoneCall 拨打电话
   */
  callFarmer() {
    const { farm } = this.data;
    
    // 获取电话号码（兼容多种数据格式）
    let phoneNumber = '';
    if (farm && farm.farmerInfo && farm.farmerInfo.phone) {
      phoneNumber = farm.farmerInfo.phone;
    } else if (farm && farm.phone) {
      phoneNumber = farm.phone;
    } else {
      // 使用默认电话（演示用）
      phoneNumber = '13812345678';
    }

    wx.makePhoneCall({
      phoneNumber: phoneNumber,
      success: () => {
        console.log('拨打电话成功');
      },
      fail: (err) => {
        console.error('拨打电话失败:', err);
        // 用户取消拨打不提示错误
        if (err.errMsg && !err.errMsg.includes('cancel')) {
          wx.showToast({
            title: '拨打电话失败',
            icon: 'none'
          });
        }
      }
    });
  },

  /**
   * 跳转到农场实况页面
   */
  goToFarmFeed() {
    const { farm } = this.data;
    if (farm) {
      wx.navigateTo({
        url: `/pages/farm-status/feed/feed?farmId=${farm.id}`
      });
    }
  },

  /**
   * 跳转到预约页面
   */
  goToReservation() {
    const { farm, dbId } = this.data;
    if (!farm) {
      wx.showToast({
        title: '无法获取农场信息',
        icon: 'none'
      });
      return;
    }

    let url = `/pages/reservation/reservation?farmId=${farm.id}`;
    if (dbId) {
      url += `&dbId=${dbId}`;
    }
    
    wx.navigateTo({ url });
  },

  // 显示错误信息
  showError(message: string) {
    wx.showToast({
      title: message,
      icon: 'error'
    });

    this.setData({
      isLoading: false
    });
  },

  // 页面分享
  onShareAppMessage() {
    const { farm, dbId } = this.data;
    if (farm) {
      let path = `/pages/detail/detail?id=${farm.id}`;
      if (dbId) {
        path += `&dbId=${dbId}`;
      }
      return {
        title: `【帮帮农】${farm.farmName || farm.farmerName} - ${farm.cropName}`,
        path: path,
        imageUrl: farm.images ? farm.images[0] : farm.coverImage
      };
    }
    return {
      title: '帮帮农 - 产地直提新模式',
      path: '/pages/index/index'
    };
  },

  onReady() {},
  onShow() {},
  onHide() {},
  onUnload() {}
});
