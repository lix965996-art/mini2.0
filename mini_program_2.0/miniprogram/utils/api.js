/**
 * API 服务层 - 对接 Web 端 SpringBoot 后端
 * 实现小程序与数据库农场数据的同步
 */

// 后端 API 基础地址（开发环境）
const BASE_URL = 'http://localhost:9090';

// 请求封装
const request = (url, method = 'GET', data = {}, header = {}) => {
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${BASE_URL}${url}`,
      method,
      data,
      header: {
        'Content-Type': 'application/json',
        ...header
      },
      success: (res) => {
        if (res.statusCode === 200) {
          // SpringBoot 返回格式: { code: "200", msg: "success", data: ... }
          if (res.data.code === '200' || res.data.code === 200) {
            resolve(res.data.data);
          } else {
            reject(new Error(res.data.msg || '请求失败'));
          }
        } else {
          reject(new Error(`HTTP Error: ${res.statusCode}`));
        }
      },
      fail: (err) => {
        console.error('请求失败:', err);
        reject(err);
      }
    });
  });
};

/**
 * 农场/农田相关 API
 */
const farmApi = {
  /**
   * 获取所有农场列表
   * 对应后端: GET /statistic
   */
  getAllFarms: () => {
    return request('/statistic', 'GET');
  },

  /**
   * 获取农场详情
   * 对应后端: GET /statistic/{id}
   */
  getFarmById: (id) => {
    return request(`/statistic/${id}`, 'GET');
  },

  /**
   * 分页获取农场列表
   * 对应后端: GET /statistic/page
   */
  getFarmsByPage: (pageNum = 1, pageSize = 10, farm = '') => {
    return request(`/statistic/page?pageNum=${pageNum}&pageSize=${pageSize}&farm=${encodeURIComponent(farm)}`, 'GET');
  },

  /**
   * 获取大屏数据（农场列表）
   * 对应后端: GET /statistic/dashboard
   */
  getDashboardFarms: () => {
    return request('/statistic/dashboard', 'GET');
  },

  /**
   * 获取统计汇总数据
   * 对应后端: GET /statistic/dashboard/summary
   */
  getDashboardSummary: () => {
    return request('/statistic/dashboard/summary', 'GET');
  }
};

/**
 * 图片池 - 用于给农场分配不重复的图片
 */
const imagePool = [
  '/images/p1.png',
  '/images/p2.png',
  '/images/p3.png',
  '/images/p4.png',
  '/images/p5.png',
  '/images/crop1.png',
  '/images/crop2.png',
  '/images/crop3.png',
  '/images/crop4.png'
];

/**
 * 根据农场ID获取对应的图片（确保不重复）
 */
const getFarmImage = (farmId) => {
  const index = (farmId - 1) % imagePool.length;
  return imagePool[index];
};

/**
 * 将后端 Statistic 数据转换为小程序农场数据格式
 * @param {Object} statistic - 后端返回的农田数据
 * @returns {Object} - 小程序农场数据格式
 */
const transformFarmData = (statistic) => {
  // 根据农场ID分配不同的图片
  const mainImage = getFarmImage(statistic.id);
  const secondImage = getFarmImage(statistic.id + 3);
  const thirdImage = getFarmImage(statistic.id + 6);
  
  return {
    id: `farm${String(statistic.id).padStart(3, '0')}`,
    dbId: statistic.id, // 保留数据库原始 ID
    farmerName: statistic.keeper || '未知农户',
    farmName: statistic.farm || '未命名农场',
    address: statistic.address || '地址未知',
    district: statistic.district || '未知区县',
    cropName: statistic.crop || '未知作物',
    // 价格信息（后端暂无，使用默认值或从其他表获取）
    price: 3.5,
    marketPrice: 5.0,
    unit: '斤',
    // 位置信息
    location: {
      latitude: statistic.centerLat ? parseFloat(statistic.centerLat) : 29.1168,
      longitude: statistic.centerLng ? parseFloat(statistic.centerLng) : 110.4783
    },
    // 区域坐标
    coordinates: statistic.coordinates ? JSON.parse(statistic.coordinates) : null,
    // 农场状态
    state: statistic.state || '正常',
    area: statistic.area || '0',
    number: statistic.number || 0,
    // 环境数据
    environment: {
      temperature: statistic.temperature,
      airHumidity: statistic.airhumidity,
      soilHumidity: statistic.soilhumidity,
      carbon: statistic.carbon,
      ph: statistic.ph,
      light: statistic.light
    },
    // 设备状态
    devices: {
      fillLight: statistic.filllight,
      monitor: statistic.monitor,
      pump: statistic.pump
    },
    // 图片（根据ID分配不同图片）
    images: [mainImage, secondImage, thirdImage],
    coverImage: mainImage,
    // 标签
    tags: generateTags(statistic),
    // 距离（需要在前端计算）
    distance: 0,
    distanceText: '计算中...'
  };
};

/**
 * 根据农场数据生成标签
 */
const generateTags = (statistic) => {
  const tags = [];
  
  if (statistic.state === '正常') {
    tags.push('生长良好');
  }
  
  if (statistic.crop) {
    // 根据作物类型添加标签
    if (statistic.crop.includes('有机') || statistic.crop.includes('绿色')) {
      tags.push('有机认证');
    }
    tags.push('新鲜采摘');
  }
  
  if (statistic.area && parseInt(statistic.area) > 100) {
    tags.push('规模种植');
  }
  
  // 确保至少有一个标签
  if (tags.length === 0) {
    tags.push('本地农场');
  }
  
  return tags.slice(0, 3); // 最多3个标签
};

/**
 * 获取并转换农场列表
 * 主要入口函数，供页面调用
 */
const getFarmList = async () => {
  try {
    const statistics = await farmApi.getDashboardFarms();
    
    if (!statistics || !Array.isArray(statistics)) {
      console.warn('后端返回数据格式异常，使用模拟数据');
      return null; // 返回 null 表示需要使用模拟数据
    }
    
    // 转换数据格式
    const farms = statistics.map(transformFarmData);
    
    console.log(`成功从后端获取 ${farms.length} 个农场数据`);
    return farms;
  } catch (error) {
    console.error('获取农场列表失败:', error);
    return null; // 返回 null 表示需要使用模拟数据
  }
};

/**
 * 获取农场详情
 */
const getFarmDetail = async (dbId) => {
  try {
    const statistic = await farmApi.getFarmById(dbId);
    
    if (!statistic) {
      return null;
    }
    
    return transformFarmData(statistic);
  } catch (error) {
    console.error('获取农场详情失败:', error);
    return null;
  }
};

// 导出 API
module.exports = {
  BASE_URL,
  request,
  farmApi,
  transformFarmData,
  getFarmList,
  getFarmDetail
};
