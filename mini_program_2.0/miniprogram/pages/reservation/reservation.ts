// pages/reservation/reservation.ts
// 帮帮农 C2F 直提模式小程序 - 预约页面

// 导入工具类
import mockData = require('../../utils/mockData');

// 获取应用实例
const app = getApp<IAppOption>();

Page({
  data: {
    // 农场信息
    farm: null as any,

    // 用户车牌号列表
    userCarNumbers: [] as string[],
    carNumberIndex: 0,
    showAddCarNumber: false,
    newCarNumber: '',

    // 表单数据
    formData: {
      date: '',
      time: '',
      carNumber: '',
      estimatedWeight: 10,
      remark: ''
    },

    // 日期范围
    minDate: '',
    maxDate: '',

    // 页面加载状态
    isLoading: true
  },

  // 生命周期函数--监听页面加载
  onLoad(options) {
    // 获取农场ID
    const farmId = options.farmId;
    
    if (farmId) {
      this.loadFarmDetail(farmId);
      this.setDateRange();
      this.loadUserCarNumbers();
    } else {
      this.showError('缺少农场ID');
    }
  },

  // 设置可选日期范围
  setDateRange() {
    const today = new Date();
    const minDate = this.formatDate(today);

    // 最大可预约日期为30天后
    const maxDate = new Date();
    maxDate.setDate(today.getDate() + 30);

    this.setData({
      minDate,
      maxDate: this.formatDate(maxDate),
      'formData.date': minDate,
      'formData.time': '10:00'
    });
  },

  // 日期格式化
  formatDate(date: Date) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
  },

  // 加载农场详情
  loadFarmDetail(farmId: string) {
    try {
      // 显示加载中
      wx.showLoading({
        title: '加载中',
        mask: true
      });

      // 从模拟数据中获取农场信息
      const farm = mockData.getFarmById(farmId);

      if (farm) {
        // 更新页面数据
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

  // 加载用户车牌号
  loadUserCarNumbers() {
    try {
      const userInfo = app.globalData.userInfo;
      if (userInfo && userInfo.carNumbers && userInfo.carNumbers.length > 0) {
        this.setData({
          userCarNumbers: userInfo.carNumbers,
          'formData.carNumber': userInfo.carNumbers[0]
        });
      }
    } catch (error) {
      console.error('加载用户车牌号失败:', error);
    }
  },

  // 选择日期
  onDateChange(e: any) {
    this.setData({
      'formData.date': e.detail.value
    });
  },

  // 选择时间
  onTimeChange(e: any) {
    this.setData({
      'formData.time': e.detail.value
    });
  },

  // 选择车牌号
  onCarNumberChange(e: any) {
    const index = parseInt(e.detail.value);
    this.setData({
      carNumberIndex: index,
      'formData.carNumber': this.data.userCarNumbers[index]
    });
  },

  // 显示添加车牌号输入框
  showCarNumberInput() {
    this.setData({
      showAddCarNumber: true,
      newCarNumber: ''
    });
  },

  // 取消添加车牌号
  cancelAddCarNumber() {
    this.setData({
      showAddCarNumber: false,
      newCarNumber: ''
    });
  },

  // 车牌号输入
  onCarNumberInput(e: any) {
    this.setData({
      newCarNumber: e.detail.value
    });
  },

  // 确认添加车牌号
  confirmAddCarNumber() {
    const { newCarNumber, userCarNumbers } = this.data;
    
    if (!newCarNumber || newCarNumber.trim() === '') {
      wx.showToast({
        title: '请输入车牌号',
        icon: 'none'
      });
      return;
    }

    // 检查重复
    if (userCarNumbers.includes(newCarNumber)) {
      wx.showToast({
        title: '该车牌号已存在',
        icon: 'none'
      });
      return;
    }

    // 添加新车牌号
    const updatedCarNumbers = [...userCarNumbers, newCarNumber];
    
    // 更新本地数据
    this.setData({
      userCarNumbers: updatedCarNumbers,
      'formData.carNumber': newCarNumber,
      carNumberIndex: updatedCarNumbers.length - 1,
      showAddCarNumber: false,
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

  // 重量变化
  onWeightChange(e: any) {
    this.setData({
      'formData.estimatedWeight': e.detail.value
    });
  },

  // 备注输入
  onRemarkInput(e: any) {
    this.setData({
      'formData.remark': e.detail.value
    });
  },

  // 提交预约
  submitReservation() {
    const { farm, formData } = this.data;

    // 表单验证
    if (!formData.date) {
      this.showToast('请选择预约日期');
      return;
    }

    if (!formData.time) {
      this.showToast('请选择预约时间');
      return;
    }

    if (!formData.carNumber) {
      this.showToast('请选择或添加车牌号');
      return;
    }

    // 构造预约数据
    const reservation = {
      farmId: farm.id,
      userId: app.globalData.userInfo ? app.globalData.userInfo.id : 'user001',
      dateTime: `${formData.date} ${formData.time}`,
      carNumber: formData.carNumber,
      estimatedWeight: formData.estimatedWeight,
      remark: formData.remark
    };

    // 显示加载中
    wx.showLoading({
      title: '提交中',
      mask: true
    });

    try {
      // 添加预约
      const newReservation = mockData.addReservation(reservation);
      
      wx.hideLoading();
      
      // 预约成功
      wx.showModal({
        title: '预约成功',
        content: `您已成功预约${farm.farmerName}的${farm.cropName}，预约时间: ${formData.date} ${formData.time}，请按时前往。`,
        showCancel: false,
        confirmText: '确定',
        success: () => {
          // 返回上一页
          wx.navigateBack();
        }
      });
    } catch (error) {
      console.error('提交预约失败:', error);
      wx.hideLoading();
      
      wx.showModal({
        title: '提交失败',
        content: '很抱歉，预约提交失败，请稍后重试。',
        showCancel: false,
        confirmText: '确定'
      });
    }
  },

  // 显示错误信息
  showError(message: string) {
    wx.showToast({
      title: message,
      icon: 'error'
    });

    // 设置为未加载状态
    this.setData({
      isLoading: false
    });
  },

  // 显示提示信息
  showToast(message: string) {
    wx.showToast({
      title: message,
      icon: 'none'
    });
  },

  // 页面分享
  onShareAppMessage() {
    const { farm } = this.data;
    if (farm) {
      return {
        title: `【帮帮农】预约${farm.farmerName}的${farm.cropName}`,
        path: `/pages/detail/detail?id=${farm.id}`,
        imageUrl: farm.coverImage
      };
    }
    return {
      title: '帮帮农 - 产地直提新模式',
      path: '/pages/index/index'
    };
  }
});
