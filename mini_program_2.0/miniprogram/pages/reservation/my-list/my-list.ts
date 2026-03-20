// pages/reservation/my-list/my-list.ts
import mockData = require('../../../utils/mockData');
import mapService = require('../../../utils/mapService');

Page({
  data: {
    activeTab: 'all',
    reservationList: [] as any[],
    filteredList: [] as any[],
    userId: 'user001' // 模拟当前用户ID
  },

  onLoad() {
    this.loadReservations();
  },

  onShow() {
    // 每次显示时刷新，以防状态变更
    this.loadReservations();
  },

  // 加载预约数据
  loadReservations() {
    const reservations = mockData.getReservationsByUserId(this.data.userId);
    
    // 处理状态文本
    const processedList = reservations.map((item: any) => {
      let statusText = '';
      switch(item.status) {
        case 'pending': statusText = '待前往'; break;
        case 'completed': statusText = '已完成'; break;
        case 'cancelled': statusText = '已取消'; break;
        default: statusText = item.status;
      }
      return {
        ...item,
        statusText
      };
    });

    // 按时间倒序
    processedList.sort((a: any, b: any) => {
      return new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime();
    });

    this.setData({
      reservationList: processedList
    });

    this.filterList(this.data.activeTab);
  },

  // 切换标签
  switchTab(e: any) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({
      activeTab: tab
    });
    this.filterList(tab);
  },

  // 筛选列表
  filterList(tab: string) {
    const list = this.data.reservationList;
    if (tab === 'all') {
      this.setData({ filteredList: list });
    } else {
      const filtered = list.filter((item: any) => item.status === tab);
      this.setData({ filteredList: filtered });
    }
  },

  // 取消预约
  cancelReservation(e: any) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '取消预约',
      content: '确定要取消这条预约吗？',
      success: (res) => {
        if (res.confirm) {
          // 这里应该调用 API 更新状态，模拟更新 mockData
          const updatedList = this.data.reservationList.map(item => {
            if (item.id === id) {
              return { ...item, status: 'cancelled', statusText: '已取消' };
            }
            return item;
          });
          
          this.setData({ reservationList: updatedList });
          this.filterList(this.data.activeTab);
          
          wx.showToast({ title: '已取消', icon: 'none' });
        }
      }
    });
  },

  // 删除记录 (仅本地隐藏，实际可能需要 API)
  deleteReservation(e: any) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '删除记录',
      content: '确定要删除这条记录吗？',
      success: (res) => {
        if (res.confirm) {
          const updatedList = this.data.reservationList.filter(item => item.id !== id);
          this.setData({ reservationList: updatedList });
          this.filterList(this.data.activeTab);
          wx.showToast({ title: '已删除', icon: 'none' });
        }
      }
    });
  },

  // 一键导航
  openNavigation(e: any) {
    const farmId = e.currentTarget.dataset.farmId;
    const farm = mockData.getFarmById(farmId);
    
    if (farm) {
      mapService.openNavigation(
        farm.farmerName,
        farm.latitude,
        farm.longitude,
        farm.address
      );
    } else {
      wx.showToast({ title: '无法获取农场位置', icon: 'none' });
    }
  },

  // 跳转详情
  goToDetail(e: any) {
    const id = e.currentTarget.dataset.id;
    // 这里可以跳转到预约详情页，或者直接跳转到农场详情页
    // 简单起见，跳转到农场详情
    const item = this.data.reservationList.find(i => i.id === id);
    if (item && item.farmId) {
      wx.navigateTo({
        url: `/pages/detail/detail?id=${item.farmId}`
      });
    }
  },
  
  // 回首页
  goHome() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  }
});
