import request from '@/utils/request'

export function page(params) {
  return request({
    url: '/api/system/config/page',
    method: 'get',
    params
  })
}

export function add(data) {
  return request({
    url: '/api/system/config',
    method: 'post',
    data
  })
}

export function update(data) {
  return request({
    url: '/api/system/config',
    method: 'put',
    data
  })
}

export function batchDel(ids) {
  return request({
    url: '/api/system/config/batch',
    method: 'delete',
    data: ids
  })
}

export function getConfigKey(configKey) {
  return request({
    url: `/api/system/config/configKey/${configKey}`,
    method: 'get'
  })
}
