<script>
import { add, update } from '@/api/system/config'
import i18n from '@/plugins/i18n'

export default {
  name: 'ConfigEditDialog',
  data() {
    return {
      show: false,

      formLoading: false,
      form: {
        configName: null,
        configKey: null,
        configValue: null,
        configType: 'N',
        remark: null
      },
      rules: {
        configName: [
          { required: true, message: i18n.t('config.form.configName.required'), trigger: 'blur' }
        ],
        configKey: [
          { required: true, message: i18n.t('config.form.configKey.required'), trigger: 'blur' }
        ],
        configValue: [
          { required: true, message: i18n.t('config.form.configValue.required'), trigger: 'blur' }
        ]
      },
    }
  },
  computed: {
    title() {
      return this.form.configId ? this.$t('config.edit.title') : this.$t('config.add.title')
    }
  },
  methods: {
    open(row) {
      Object.assign(this.$data, this.$options.data())
      this.form = Object.assign(this.form, row)
      this.show = true
    },
    onSubmit() {
      this.$refs['form'].validate(valid => {
        if (!valid) {
          return false
        }

        this.formLoading = true
        const reqPromise = this.form.configId ? update(this.form) : add(this.form)
        reqPromise.then(() => {
          this.$message.success(this.form.configId ? this.$t('config.edit.success') : this.$t('config.add.success'))
          this.show = false
          this.$emit('complete')
        }).finally(() => {
          this.formLoading = false
        })
      })
    },
    onDialogOpen() {
      this.$nextTick(() => {
        if (this.$refs.form) {
          this.$refs.form.clearValidate();
        }
      });
    },
  }
}
</script>

<template>
  <el-dialog
    :title="title"
    :visible.sync="show"
    :close-on-click-modal="false"
    width="600px"
    @open="onDialogOpen"
  >
    <el-form ref="form" :model="form" :rules="rules" label-width="100px">
      <el-form-item :label="$t('config.form.configName')" prop="configName">
        <el-input v-model="form.configName" :placeholder="$t('config.form.configName.placeholder')" maxlength="100" />
      </el-form-item>
      <el-form-item :label="$t('config.form.configKey')" prop="configKey">
        <el-input v-model="form.configKey" :placeholder="$t('config.form.configKey.placeholder')" maxlength="100" />
      </el-form-item>
      <el-form-item :label="$t('config.form.configValue')" prop="configValue">
        <el-input v-model="form.configValue" :placeholder="$t('config.form.configValue.placeholder')" type="textarea" :rows="3" />
      </el-form-item>
      <el-form-item :label="$t('config.form.configType')" prop="configType">
        <el-radio-group v-model="form.configType">
          <el-radio label="Y">{{ $t('config.form.configType.yes') }}</el-radio>
          <el-radio label="N">{{ $t('config.form.configType.no') }}</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="$t('config.form.remark')" prop="remark">
        <el-input v-model="form.remark" :placeholder="$t('config.form.remark.placeholder')" type="textarea" :rows="2" maxlength="255" />
      </el-form-item>
    </el-form>
    <div slot="footer">
      <el-button @click="show = false">{{ $t('general.form.cancel') }}</el-button>
      <el-button :loading="formLoading" class="eu-submit-btn" type="primary" @click="onSubmit">{{ $t('general.form.submit') }}</el-button>
    </div>
  </el-dialog>
</template>

<style scoped lang="scss">

</style>
