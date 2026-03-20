// pages/index/index.ts
// 帮帮农 C2F 直提模式小程序 - 首页逻辑
// Task 5: 首页 UI 重构 - iOS 风格

import mapService = require('../../utils/mapService');
import mockData = require('../../utils/mockData');
import api = require('../../utils/api');

// 获取应用实例
const app = getApp<IAppOption>();

Page({
  data: {
    // 布局相关
    statusBarHeight: 20, // 默认值，onLoad会更新
    sheetState: 'half', // 'min' | 'half' | 'full'
    sheetHeight: 60, // 当前sheet高度百分比 (0-92)
    isDragging: false, // 是否正在拖拽
    windowHeight: 0, // 屏幕高度
    
    // 地图数据
    mapCenter: {
      latitude: 29.117001,
      longitude: 110.479191
    },
    mapScale: 12,
    mapMarkers: [] as any[],
    
    // 农场数据
    farmList: [] as any[],
    filteredList: [] as any[],
    selectedFarm: null as any,
    
    // 搜索和筛选
    searchKeyword: '',
    sortType: 'distance', // 'distance' | 'price' | 'stock'
    sortOrder: 'asc', // 'asc' | 'desc'
    
    // 定位状态
    hasLocation: false,
    
    // 手势相关
    touchStartY: 0,
    touchStartTime: 0
  },

  onLoad() {
    // 1. 获取系统信息以适配顶部栏
    this.setupLayout();
    
    // 2. 加载初始数据
    this.loadFarmData();
    
    // 3. 获取用户位置
    this.getUserLocation();
  },

  onShow() {
    // 页面显示时刷新，确保距离信息最新
    if (this.data.hasLocation) {
      this.refreshLocation();
    }
  },

  // 布局设置
  setupLayout() {
    const systemInfo = wx.getSystemInfoSync();
    const menuButtonInfo = wx.getMenuButtonBoundingClientRect();
    
    // 计算导航栏高度
    const statusBarHeight = systemInfo.statusBarHeight;
    const navBarHeight = (menuButtonInfo.top - statusBarHeight) * 2 + menuButtonInfo.height;
    const headerHeight = statusBarHeight + navBarHeight;
    
    this.setData({
      statusBarHeight,
      navBarHeight,
      headerHeight,
      menuButtonTop: menuButtonInfo.top,
      menuButtonHeight: menuButtonInfo.height,
      menuButtonLeft: menuButtonInfo.left, // 胶囊按钮左边界
      screenWidth: systemInfo.windowWidth,
      windowHeight: systemInfo.windowHeight // 屏幕高度用于拖拽计算
    });
  },

  // 加载农场数据
  async loadFarmData() {
    wx.showLoading({ title: '加载中...' });
    
    try {
      // 优先从后端 API 获取数据
      const farmList = await api.getFarmList();
      
      if (farmList && farmList.length > 0) {
        console.log('使用后端数据:', farmList.length, '个农场');
        this.setData({
          farmList,
          filteredList: farmList
        });
      } else {
        // 后端无数据，使用模拟数据
        console.log('后端无数据，使用模拟数据');
        this.setData({
          farmList: mockData.farmList,
          filteredList: mockData.farmList
        });
      }
    } catch (error) {
      console.error('从后端获取数据失败，使用模拟数据:', error);
      // 请求失败，使用模拟数据
      this.setData({
        farmList: mockData.farmList,
        filteredList: mockData.farmList
      });
    }
    
    wx.hideLoading();
    
    // 初始化地图标记
    this.updateMapMarkers();
  },

  // 获取用户位置
  async getUserLocation() {
    try {
      const location = await mapService.getCurrentLocation();
      
      this.setData({
        mapCenter: {
          latitude: location.latitude,
          longitude: location.longitude
        },
        hasLocation: true
      });
      
      // 更新农场距离
      this.updateFarmDistances(location);
    } catch (error) {
      console.error('定位失败', error);
      wx.showToast({
        title: '定位失败，显示默认位置',
        icon: 'none'
      });
      
      // 使用默认位置更新距离
      this.updateFarmDistances(mapService.DEFAULT_LOCATION);
    }
  },

  // 刷新定位
  refreshLocation() {
    this.getUserLocation();
    // 回到当前位置
    const mapCtx = wx.createMapContext('farmMap');
    mapCtx.moveToLocation();
  },

  // 更新农场距离信息
  updateFarmDistances(location: any) {
    const { farmList } = this.data;
    
    // 使用 mapService 计算距离
    const updatedList = mapService.calculateFarmDistance(farmList, location);
    
    this.setData({
      farmList: updatedList,
      filteredList: updatedList
    });
    
    // 重新筛选和排序
    this.filterAndSortList();
    
    // 更新地图标记
    this.updateMapMarkers();
  },

  // 更新地图标记
  updateMapMarkers() {
    const { filteredList } = this.data;
    
    const markers = filteredList.map((farm: any) => {
      // 兼容两种数据格式：location 对象或直接的 latitude/longitude
      const lat = farm.location ? farm.location.latitude : farm.latitude;
      const lng = farm.location ? farm.location.longitude : farm.longitude;
      
      // 选中状态的标记可以大一点或换个颜色（可选优化）
      const isSelected = this.data.selectedFarm && this.data.selectedFarm.id === farm.id;
      
      return {
        id: parseInt(farm.id.replace('farm', '')), // 提取数字ID作为marker id
        latitude: lat,
        longitude: lng,
        width: isSelected ? 60 : 50,
        height: isSelected ? 60 : 50,
        iconPath: '/images/2.png', // 自定义标记图标
        callout: {
          content: farm.farmName || farm.farmerName,
          padding: 8,
          borderRadius: 8,
          display: 'BYCLICK',
          textAlign: 'center',
          color: '#2E7D32',
          bgColor: '#ffffff',
          borderWidth: 1,
          borderColor: '#E8F5E9',
          fontSize: 12
        },
        // 自定义数据
        dataset: {
          farmId: farm.id
        }
      };
    }).filter((marker: any) => !isNaN(marker.latitude) && !isNaN(marker.longitude));
    
    this.setData({
      mapMarkers: markers
    });
  },

  // 点击地图标记
  onMarkerTap(e: any) {
    const markerId = e.markerId;
    // 还原 farmId
    const selectedFarm = this.data.filteredList.find((f: any) => parseInt(f.id.replace('farm', '')) === markerId);
    
    if (selectedFarm) {
      this.setData({
        selectedFarm,
        sheetState: 'half' // 选中时展开一半显示详情
      });
      // 更新 marker 样式（重新生成 markers）
      this.updateMapMarkers();
    }
  },

  // 点击地图空白处
  onMapTap() {
    this.setData({
      selectedFarm: null,
      sheetState: 'min' // 收起到底部
    });
    this.updateMapMarkers();
  },

  // 关闭详情（返回列表）
  closeDetail() {
    this.setData({
      selectedFarm: null,
      sheetState: 'half' // 返回列表状态
    });
    this.updateMapMarkers();
  },

  // 搜索输入
  onSearchInput(e: any) {
    const keyword = e.detail.value;
    this.setData({
      searchKeyword: keyword
    });
    this.filterAndSortList();
  },

  // 切换排序
  changeSort(e: any) {
    const type = e.currentTarget.dataset.sort;
    if (this.data.sortType === type) {
      // 切换升降序
      this.setData({
        sortOrder: this.data.sortOrder === 'asc' ? 'desc' : 'asc'
      });
    } else {
      // 切换排序类型，默认升序
      this.setData({
        sortType: type,
        sortOrder: 'asc'
      });
    }
    this.filterAndSortList();
  },

  // 筛选和排序列表
  filterAndSortList() {
    let list = [...this.data.farmList];
    const { searchKeyword, sortType, sortOrder } = this.data;
    
    // 1. 筛选
    if (searchKeyword) {
      const key = searchKeyword.toLowerCase();
      list = list.filter((item: any) => 
        item.farmerName.toLowerCase().includes(key) || 
        item.cropName.toLowerCase().includes(key) ||
        (item.tags && item.tags.some((t: string) => t.toLowerCase().includes(key)))
      );
    }
    
    // 2. 排序
    list.sort((a: any, b: any) => {
      let valA, valB;
      
      switch (sortType) {
        case 'price':
          valA = a.price;
          valB = b.price;
          break;
        case 'stock':
          valA = a.stock;
          valB = b.stock;
          break;
        case 'distance':
        default:
          valA = a.distance || 0;
          valB = b.distance || 0;
          break;
      }
      
      if (sortOrder === 'asc') {
        return valA - valB;
      } else {
        return valB - valA;
      }
    });
    
    this.setData({
      filteredList: list
    });
    
    // 更新地图标记
    this.updateMapMarkers();
  },

  // 跳转详情页
  goToDetail(e: any) {
    const farmId = e.currentTarget.dataset.farmId || e.detail.farmId;
    const dbId = e.currentTarget.dataset.dbId || e.detail.dbId;
    
    if (farmId) {
      let url = `/pages/detail/detail?id=${farmId}`;
      if (dbId) {
        url += `&dbId=${dbId}`;
      }
      wx.navigateTo({ url });
    }
  },

  // 导航到农场
  navigateToFarm(e: any) {
    const farmId = e.currentTarget.dataset.farmId || e.detail.farmId;
    const farm = this.data.farmList.find((f: any) => f.id === farmId);
    
    if (farm) {
      mapService.openNavigation(
        farm.farmerName,
        farm.latitude,
        farm.longitude,
        farm.address
      );
    }
  },

  // Bottom Sheet 手势处理
  onSheetTouchStart(e: any) {
    this.setData({
      touchStartY: e.touches[0].clientY,
      touchStartTime: Date.now(),
      isDragging: true
    });
  },

  onSheetTouchMove(e: any) {
    if (!this.data.isDragging) return;
    
    const currentY = e.touches[0].clientY;
    const windowHeight = this.data.windowHeight || wx.getSystemInfoSync().windowHeight;
    
    // 计算新的高度百分比 (从底部算起)
    let newHeight = ((windowHeight - currentY) / windowHeight) * 100;
    
    // 限制范围: 最小15%, 最大92%
    newHeight = Math.max(15, Math.min(92, newHeight));
    
    this.setData({
      sheetHeight: newHeight,
      sheetState: 'custom' // 自定义状态
    });
  },

  onSheetTouchEnd(e: any) {
    this.setData({ isDragging: false });
    
    // 可选：吸附到最近的预设位置
    const height = this.data.sheetHeight;
    if (height < 20) {
      this.setData({ sheetHeight: 15, sheetState: 'min' });
    } else if (height > 80) {
      this.setData({ sheetHeight: 92, sheetState: 'full' });
    }
    // 其他位置保持当前高度
  },
  
  // 切换 Sheet 状态
  toggleSheet() {
    const states = ['min', 'half', 'full'];
    const current = states.indexOf(this.data.sheetState);
    const next = (current + 1) % states.length;
    this.setData({ sheetState: states[next] as any });
  },

  // 跳转到发起团购页面
  goToGroupBuyLaunch() {
    // 如果有选中的农场，直接跳转到该农场的团购发起页
    if (this.data.selectedFarm) {
      wx.navigateTo({
        url: `/pages/group-buy/launch/launch?farmId=${this.data.selectedFarm.id}`
      });
    } else {
      // 没有选中农场，提示用户先选择
      wx.showToast({
        title: '请先选择一个农场',
        icon: 'none'
      });
    }
  }
});
