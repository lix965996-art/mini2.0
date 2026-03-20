// 角色管理工具类
// 用于管理用户角色切换和权限控制

const ROLE_TYPES = {
  CONSUMER: 'consumer', // 消费者
  FARMER: 'farmer'      // 农民
};

const STORAGE_KEY = {
  CURRENT_ROLE: 'current_role',
  USER_INFO: 'user_info',
  ROLE_DATA: 'role_data'
};

class RoleManager {
  constructor() {
    this.currentRole = null;
    this.userInfo = null;
    this.init();
  }

  // 初始化，从缓存读取当前角色
  init() {
    try {
      const role = wx.getStorageSync(STORAGE_KEY.CURRENT_ROLE);
      const userInfo = wx.getStorageSync(STORAGE_KEY.USER_INFO);
      
      if (role) {
        this.currentRole = role;
      }
      if (userInfo) {
        this.userInfo = userInfo;
      }
    } catch (e) {
      console.error('初始化角色管理器失败:', e);
    }
  }

  // 获取当前角色
  getCurrentRole() {
    return this.currentRole || ROLE_TYPES.CONSUMER;
  }

  // 设置当前角色
  setCurrentRole(role) {
    if (role !== ROLE_TYPES.CONSUMER && role !== ROLE_TYPES.FARMER) {
      console.error('无效的角色类型:', role);
      return false;
    }

    this.currentRole = role;
    
    try {
      wx.setStorageSync(STORAGE_KEY.CURRENT_ROLE, role);
      return true;
    } catch (e) {
      console.error('保存角色失败:', e);
      return false;
    }
  }

  // 切换角色
  switchRole(newRole) {
    const oldRole = this.currentRole;
    
    if (this.setCurrentRole(newRole)) {
      console.log(`角色切换: ${oldRole} -> ${newRole}`);
      
      // 触发角色切换事件
      this.onRoleChanged(oldRole, newRole);
      
      return true;
    }
    
    return false;
  }

  // 角色切换回调
  onRoleChanged(oldRole, newRole) {
    // 可以在这里添加角色切换后的逻辑
    // 例如：清除旧角色的缓存数据、重新加载页面等
    
    // 跳转到对应角色的首页
    if (newRole === ROLE_TYPES.CONSUMER) {
      wx.reLaunch({
        url: '/pages/index/index'
      });
    } else if (newRole === ROLE_TYPES.FARMER) {
      wx.reLaunch({
        url: '/pages/farmer/work/work'
      });
    }
  }

  // 检查是否是消费者角色
  isConsumer() {
    return this.getCurrentRole() === ROLE_TYPES.CONSUMER;
  }

  // 检查是否是农民角色
  isFarmer() {
    return this.getCurrentRole() === ROLE_TYPES.FARMER;
  }

  // 保存用户信息
  setUserInfo(userInfo) {
    this.userInfo = userInfo;
    
    try {
      wx.setStorageSync(STORAGE_KEY.USER_INFO, userInfo);
    } catch (e) {
      console.error('保存用户信息失败:', e);
    }
  }

  // 获取用户信息
  getUserInfo() {
    return this.userInfo;
  }

  // 保存角色相关数据
  setRoleData(role, data) {
    try {
      const allRoleData = wx.getStorageSync(STORAGE_KEY.ROLE_DATA) || {};
      allRoleData[role] = data;
      wx.setStorageSync(STORAGE_KEY.ROLE_DATA, allRoleData);
    } catch (e) {
      console.error('保存角色数据失败:', e);
    }
  }

  // 获取角色相关数据
  getRoleData(role) {
    try {
      const allRoleData = wx.getStorageSync(STORAGE_KEY.ROLE_DATA) || {};
      return allRoleData[role] || null;
    } catch (e) {
      console.error('获取角色数据失败:', e);
      return null;
    }
  }

  // 清除所有数据（登出时使用）
  clearAll() {
    this.currentRole = null;
    this.userInfo = null;
    
    try {
      wx.removeStorageSync(STORAGE_KEY.CURRENT_ROLE);
      wx.removeStorageSync(STORAGE_KEY.USER_INFO);
      wx.removeStorageSync(STORAGE_KEY.ROLE_DATA);
    } catch (e) {
      console.error('清除数据失败:', e);
    }
  }

  // 检查用户是否有某个角色的权限
  hasRolePermission(role) {
    // 这里可以根据后端返回的用户信息判断
    // 暂时返回 true，表示用户可以切换任意角色
    return true;
  }
}

// 导出单例
const roleManager = new RoleManager();

module.exports = {
  roleManager,
  ROLE_TYPES
};
