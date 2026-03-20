/**
 * 帮帮农C2F直提模式小程序 - 地图服务工具
 * 基于腾讯地图SDK封装常用功能
 */

// 腾讯地图key (模拟)
const MAP_KEY = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ123456';

// 默认地图中心位置 (张家界市中心)
const DEFAULT_LOCATION = {
  latitude: 29.117001,
  longitude: 110.479191
};

// 计算两个坐标点之间的距离 (km)
function calculateDistance(lat1, lng1, lat2, lng2) {
  const EARTH_RADIUS = 6378.137; // 地球半径 (km)
  const rad = Math.PI / 180;
  
  const lat1Rad = lat1 * rad;
  const lat2Rad = lat2 * rad;
  const a = lat1Rad - lat2Rad;
  const b = (lng1 - lng2) * rad;
  
  const s = 2 * Math.asin(Math.sqrt(Math.pow(Math.sin(a/2), 2) + 
    Math.cos(lat1Rad) * Math.cos(lat2Rad) * Math.pow(Math.sin(b/2), 2)));
    
  return (s * EARTH_RADIUS).toFixed(1);
}

// 格式化距离显示
function formatDistance(distance) {
  if (distance < 1) {
    return `${(distance * 1000).toFixed(0)}m`;
  }
  return `${distance}km`;
}

// 导出地图服务
module.exports = {
  // 获取用户当前位置
  getCurrentLocation() {
    return new Promise((resolve, reject) => {
      wx.getLocation({
        type: 'gcj02',
        isHighAccuracy: true,
        success(res) {
          resolve({
            latitude: res.latitude,
            longitude: res.longitude,
            speed: res.speed,
            accuracy: res.accuracy
          });
        },
        fail(err) {
          console.error('获取位置失败', err);
          // 失败时返回默认位置
          resolve(DEFAULT_LOCATION);
          // reject(err);
        }
      });
    });
  },
  
  // 打开导航
  openNavigation(name, latitude, longitude, address) {
    return new Promise((resolve, reject) => {
      wx.openLocation({
        latitude,
        longitude,
        name,
        address,
        scale: 18,
        success(res) {
          resolve(res);
        },
        fail(err) {
          reject(err);
        }
      });
    });
  },
  
  // 计算并更新农场列表距离
  calculateFarmDistance(farmList, userLocation) {
    return farmList.map(farm => {
      // 兼容两种数据格式：location 对象或直接的 latitude/longitude
      const farmLat = farm.location ? farm.location.latitude : farm.latitude;
      const farmLng = farm.location ? farm.location.longitude : farm.longitude;
      
      const distance = calculateDistance(
        userLocation.latitude, 
        userLocation.longitude,
        farmLat,
        farmLng
      );
      
      return {
        ...farm,
        distance: parseFloat(distance),
        distanceText: formatDistance(distance)
      };
    });
  },
  
  // 计算两点间的距离
  calculateDistance,
  
  // 格式化距离
  formatDistance,
  
  // 默认位置
  DEFAULT_LOCATION
};
