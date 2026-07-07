<template>
  <div class="page-container">
    <div class="page-body">
      <query-expand-wrapper :show="isQueryShow">
        <el-form :model="queryParams" :inline="true">
          <el-form-item :label="$t('config.query.configName')">
            <el-input v-model="queryParams.configName" :placeholder="$t('config.query.configName.placeholder')" />
          </el-form-item>
          <el-form-item :label="$t('config.query.configKey')">
            <el-input v-model="queryParams.configKey" :placeholder="$t('config.query.configKey.placeholder')" />
          </el-form-item>
          <el-form-item :label="$t('config.query.configType')">
            <el-select v-model="queryParams.configType" :placeholder="$t('config.query.configType')" clearable style="width: 120px">
              <el-option :label="$t('config.column.configType.yes')" value="Y" />
              <el-option :label="$t('config.column.configType.no')" value="N" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" icon="el-icon-search" @click="onQuery">{{ $t('general.query.search') }}</el-button>
            <el-button icon="el-icon-refresh" plain @click="onRefresh">{{ $t('general.query.reset') }}</el-button>
          </el-form-item>
        </el-form>
      </query-expand-wrapper>
      <div v-loading="loading">
        <eu-table-toolbar
          :multiple-disabled="multipleDisabled"
          :opt-show="{
            sort: false,
            import: false
          }"
          :permission="{
            add: ['system:config:add'],
            del: ['system:config:del'],
            export: ['system:config:export'],
          }"
          :ref-table="$refs.table"
          @add="onAdd"
          @batchDel="onBatchDel"
          @export="onExport"
          @refresh="onRefresh"
          :searchToggle.sync="isQueryShow"
        />
        <el-table
          ref="table"
          :data="list"
          @selection-change="onSelectionChange"
          style="width: 100%"
        >
          <el-table-column type="selection"></el-table-column>
          <el-table-column prop="configName" :label="$t('config.column.configName')"></el-table-column>
          <el-table-column prop="configKey" :label="$t('config.column.configKey')"></el-table-column>
          <el-table-column prop="configValue" :label="$t('config.column.configValue')"></el-table-column>
          <el-table-column prop="configType" :label="$t('config.column.configType')">
            <template #default="{ row }">
              <el-tag v-if="row.configType === 'Y'" type="success">{{ $t('config.column.configType.yes') }}</el-tag>
              <el-tag v-else type="info">{{ $t('config.column.configType.no') }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="remark" :label="$t('config.column.remark')"></el-table-column>
          <el-table-column v-permissions="['system:config:edit', 'system:config:del']" :label="$t('general.column.operation')">
            <template #default="{ row }">
              <el-button v-permissions="['system:config:edit']" type="text" @click="onRowUpdate(row)">{{ $t('general.edit') }}</el-button>
              <el-button v-if="row.configType !== 'Y'" v-permissions="['system:config:del']" type="text" @click="onRowDelete(row)">{{ $t('general.del') }}</el-button>
            </template>
          </el-table-column>
        </el-table>
        <pagination
          :total="total"
          :page.sync="queryParams.page"
          :limit.sync="queryParams.size"
          @pagination="onQuery"
        />
      </div>
    </div>

    <config-edit-dialog ref="configEditDialog" @complete="onRefresh" />
  </div>
</template>

<script>
import { page, batchDel } from '@/api/system/config'
import ConfigEditDialog from '@/views/system/config/ConfigEditDialog.vue'
export default {
  name: 'Config',
  components: { ConfigEditDialog },
  data() {
    return {
      loading: false,
      list: [],
      total: 0,

      queryParams: {
        configName: null,
        configKey: null,
        configType: null,
        page: 1,
        size: 10
      },

      isQueryShow: true,
      multipleDisabled: true,
    }
  },
  mounted() {
    this.onRefresh()
  },
  methods: {
    onQuery() {
      this.loading = true
      page(this.queryParams).then(res => {
        this.list = res.data.records
        this.total = res.data.total
      }).finally(() => {
        this.loading = false
      })
    },
    onRefresh() {
      this.queryParams = this.$options.data().queryParams
      this.onQuery()
    },
    onAdd() {
      this.$refs.configEditDialog.open({
        configType: 'N'
      })
    },
    onExport() {
      this.$download('/api/system/config/export', this.queryParams, `config_${new Date().getTime()}.xlsx`)
    },
    onBatchDel() {
      const ids = this.$refs.table.selection.map(item => item.configId)
      this.$confirm(this.$t('general.confirm.delete.batch.message', { length: ids.length }), this.$t('general.confirm.title'), {
        confirmButtonText: this.$t('general.confirm.confirm'),
        cancelButtonText: this.$t('general.confirm.cancel'),
        type: 'warning',
        beforeClose: (action, instance, done) => {
          if (action === 'confirm') {
            instance.confirmButtonLoading = true;
            batchDel(ids).then(() => {
              this.$message.success(this.$t('general.confirm.delete.success'))
              done()
              this.onRefresh()
            }).finally(() => {
              instance.confirmButtonLoading = false;
            })
          } else {
            done()
          }
        }
      });
    },
    onSelectionChange(selection) {
      this.multipleDisabled = !selection.length
    },
    onRowUpdate(row) {
      this.$refs.configEditDialog.open(row)
    },
    onRowDelete(row) {
      this.$confirm(this.$t('general.confirm.delete.message', { key: row.configName }), this.$t('general.confirm.title'), {
        confirmButtonText: this.$t('general.confirm.confirm'),
        cancelButtonText: this.$t('general.confirm.cancel'),
        type: 'warning',
        beforeClose: (action, instance, done) => {
          if (action === 'confirm') {
            instance.confirmButtonLoading = true;
            batchDel([row.configId]).then(() => {
              this.$message.success(this.$t('general.confirm.delete.success'))
              done()
              this.onRefresh()
            }).finally(() => {
              instance.confirmButtonLoading = false;
            })
          } else {
            done()
          }
        }
      });
    }
  },
}
</script>
