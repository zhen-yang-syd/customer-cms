'use client'

import { useState, useEffect } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
// import { zodResolver } from '@hookform/resolvers/zod' // 暂时禁用
import { ShadowButton } from '@/components/ui/shadow-button'
import { ShadowInput, ShadowTextarea } from '@/components/ui/shadow-input'
import { ShadowSelect } from '@/components/ui/shadow-select'
import { ShadowBox } from '@/components/ui/shadow-box'
import { LoadingSpinner, DataState } from '@/components/ui/loading-spinner'
import type { CustomerFormData } from '@/lib/validations/customer'
// import { customerFormSchema } from '@/lib/validations/customer' // 暂时不使用
import type { Customer, CustomerTag } from '@/lib/types/customer'
// import { supabase } from '@/lib/supabase' // 暂时不需要

interface CustomerFormProps {
  customer?: Customer
  onSubmit: (data: CustomerFormData) => Promise<void>
  onCancel?: () => void
  isLoading?: boolean
  submitLabel?: string
}

export function CustomerForm({ 
  customer, 
  onSubmit, 
  onCancel, 
  isLoading = false,
  submitLabel = '保存客户'
}: CustomerFormProps) {
  const [tags, setTags] = useState<CustomerTag[]>([])
  const [tagsLoading, setTagsLoading] = useState(true)
  const [tagsError, setTagsError] = useState<Error | null>(null)

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isDirty },
  } = useForm<CustomerFormData>({
    // resolver: zodResolver(customerFormSchema), // 暂时禁用zod验证
    defaultValues: customer ? {
      full_name: customer.full_name,
      nickname: customer.nickname || '',
      email: customer.email || '',
      phone: customer.phone || '',
      birthday: customer.birthday || '',
      occupation: customer.occupation || '',
      company: customer.company || '',
      source: customer.source || '',
      notes: customer.notes || '',
      addresses: [],
      tags: [],
    } : {
      full_name: '',
      nickname: '',
      email: '',
      phone: '',
      birthday: '',
      occupation: '',
      company: '',
      source: '',
      notes: '',
      addresses: [],
      tags: [],
    }
  })

  const { fields: addressFields, append: appendAddress, remove: removeAddress } = useFieldArray({
    control,
    name: 'addresses'
  })

  // 获取可用标签
  useEffect(() => {
    async function fetchTags() {
      try {
        setTagsLoading(true)
        const response = await fetch('/api/customers/tags')
        if (!response.ok) {
          throw new Error('获取标签失败')
        }
        const tagsData = await response.json()
        setTags(tagsData)
      } catch (error) {
        console.error('获取标签失败:', error)
        setTagsError(error as Error)
      } finally {
        setTagsLoading(false)
      }
    }

    fetchTags()
  }, [])

  const handleFormSubmit = async (data: CustomerFormData) => {
    try {
      await onSubmit(data)
    } catch (error) {
      console.error('提交表单失败:', error)
    }
  }

  const addNewAddress = () => {
    appendAddress({
      address_line_1: '',
      address_line_2: '',
      city: '',
      state: '',
      country: '中国',
      postal_code: '',
      is_default: addressFields.length === 0, // 第一个地址默认为默认地址
      address_type: 'home'
    })
  }

  const sourceOptions = [
    { value: 'referral', label: '朋友推荐' },
    { value: 'social_media', label: '社交媒体' },
    { value: 'website', label: '官方网站' },
    { value: 'advertisement', label: '广告' },
    { value: 'event', label: '活动/展会' },
    { value: 'other', label: '其他' }
  ]

  return (
    <ShadowBox className="p-6">
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        {/* 基本信息 */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">基本信息</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                姓名 <span className="text-red-500">*</span>
              </label>
              <ShadowInput
                {...register('full_name')}
                placeholder="请输入客户姓名"
                shadowVariant={errors.full_name ? 'error' : 'default'}
              />
              {errors.full_name && (
                <p className="mt-1 text-sm text-red-600">{errors.full_name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                昵称
              </label>
              <ShadowInput
                {...register('nickname')}
                placeholder="客户昵称（可选）"
                shadowVariant={errors.nickname ? 'error' : 'default'}
              />
              {errors.nickname && (
                <p className="mt-1 text-sm text-red-600">{errors.nickname.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                邮箱地址
              </label>
              <ShadowInput
                type="email"
                {...register('email')}
                placeholder="客户邮箱地址"
                shadowVariant={errors.email ? 'error' : 'default'}
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                手机号码
              </label>
              <ShadowInput
                type="tel"
                {...register('phone')}
                placeholder="客户手机号码"
                shadowVariant={errors.phone ? 'error' : 'default'}
              />
              {errors.phone && (
                <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
              )}
              <p className="mt-1 text-xs text-gray-500">
                邮箱和手机号至少填写一个
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                生日
              </label>
              <ShadowInput
                type="date"
                {...register('birthday')}
                shadowVariant={errors.birthday ? 'error' : 'default'}
              />
              {errors.birthday && (
                <p className="mt-1 text-sm text-red-600">{errors.birthday.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                职业
              </label>
              <ShadowInput
                {...register('occupation')}
                placeholder="客户职业"
                shadowVariant={errors.occupation ? 'error' : 'default'}
              />
              {errors.occupation && (
                <p className="mt-1 text-sm text-red-600">{errors.occupation.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                公司
              </label>
              <ShadowInput
                {...register('company')}
                placeholder="客户公司"
                shadowVariant={errors.company ? 'error' : 'default'}
              />
              {errors.company && (
                <p className="mt-1 text-sm text-red-600">{errors.company.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                客户来源
              </label>
              <ShadowSelect
                {...register('source')}
                options={sourceOptions}
                placeholder="请选择客户来源"
                shadowVariant={errors.source ? 'error' : 'default'}
              />
              {errors.source && (
                <p className="mt-1 text-sm text-red-600">{errors.source.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* 标签选择 */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">客户标签</h3>
          <DataState
            isLoading={tagsLoading}
            isEmpty={tags.length === 0}
            error={tagsError}
            loadingComponent={<div className="flex gap-2">
              {[1,2,3].map(i => <div key={i} className="h-8 w-20 bg-gray-200 rounded animate-pulse" />)}
            </div>}
            emptyComponent={<p className="text-gray-500 text-sm">暂无可用标签</p>}
          >
            <div className="flex flex-wrap gap-2">
              {tags.map(tag => (
                <label key={tag.id} className="flex items-center">
                  <input
                    type="checkbox"
                    value={tag.id}
                    {...register('tags')}
                    className="sr-only"
                  />
                  <span 
                    className={`
                      px-3 py-1 rounded-full text-sm cursor-pointer transition-all
                      border-2 border-transparent
                      ${watch('tags')?.includes(tag.id) 
                        ? `bg-blue-100 border-blue-300 text-blue-800` 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }
                    `}
                    style={{ 
                      backgroundColor: watch('tags')?.includes(tag.id) ? `${tag.color}20` : undefined,
                      borderColor: watch('tags')?.includes(tag.id) ? tag.color : undefined,
                    }}
                  >
                    {tag.icon && <span className="mr-1">{tag.icon}</span>}
                    {tag.name}
                  </span>
                </label>
              ))}
            </div>
          </DataState>
        </div>

        {/* 地址信息 */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">地址信息</h3>
            <ShadowButton
              type="button"
              size="sm"
              onClick={addNewAddress}
              shadowVariant="success"
            >
              + 添加地址
            </ShadowButton>
          </div>

          {addressFields.length === 0 ? (
            <p className="text-gray-500 text-sm py-4">暂无地址信息，点击上方按钮添加</p>
          ) : (
            <div className="space-y-4">
              {addressFields.map((field, index) => (
                <ShadowBox key={field.id} className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-900">地址 {index + 1}</h4>
                    <ShadowButton
                      type="button"
                      size="sm"
                      shadowVariant="danger"
                      onClick={() => removeAddress(index)}
                    >
                      删除
                    </ShadowButton>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        详细地址 <span className="text-red-500">*</span>
                      </label>
                      <ShadowInput
                        {...register(`addresses.${index}.address_line_1`)}
                        placeholder="街道地址"
                        size="sm"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        地址类型
                      </label>
                      <ShadowSelect
                        {...register(`addresses.${index}.address_type`)}
                        options={[
                          { value: 'home', label: '家庭地址' },
                          { value: 'work', label: '工作地址' },
                          { value: 'other', label: '其他' }
                        ]}
                        size="sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        城市 <span className="text-red-500">*</span>
                      </label>
                      <ShadowInput
                        {...register(`addresses.${index}.city`)}
                        placeholder="城市"
                        size="sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        省份/州
                      </label>
                      <ShadowInput
                        {...register(`addresses.${index}.state`)}
                        placeholder="省份或州"
                        size="sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        邮政编码
                      </label>
                      <ShadowInput
                        {...register(`addresses.${index}.postal_code`)}
                        placeholder="邮政编码"
                        size="sm"
                      />
                    </div>

                    <div className="flex items-center pt-6">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          {...register(`addresses.${index}.is_default`)}
                          className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200"
                        />
                        <span className="ml-2 text-sm text-gray-700">设为默认地址</span>
                      </label>
                    </div>
                  </div>
                </ShadowBox>
              ))}
            </div>
          )}
        </div>

        {/* 备注 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            备注信息
          </label>
          <ShadowTextarea
            {...register('notes')}
            placeholder="关于客户的额外信息..."
            rows={4}
            shadowVariant={errors.notes ? 'error' : 'default'}
          />
          {errors.notes && (
            <p className="mt-1 text-sm text-red-600">{errors.notes.message}</p>
          )}
        </div>

        {/* 表单操作按钮 */}
        <div className="flex gap-4 pt-6 border-t border-gray-200">
          {onCancel && (
            <ShadowButton
              type="button"
              shadowVariant="warning"
              onClick={onCancel}
              disabled={isLoading}
            >
              取消
            </ShadowButton>
          )}
          
          <ShadowButton
            type="submit"
            disabled={isLoading || !isDirty}
            className="flex-1"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <LoadingSpinner size="sm" />
                处理中...
              </span>
            ) : (
              submitLabel
            )}
          </ShadowButton>
        </div>

        {/* 表单验证错误总览 */}
        {Object.keys(errors).length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-red-800 mb-2">请修正以下错误：</h4>
            <ul className="text-sm text-red-700 space-y-1">
              {Object.entries(errors).map(([field, error]) => (
                <li key={field}>• {error?.message}</li>
              ))}
            </ul>
          </div>
        )}
      </form>
    </ShadowBox>
  )
}
