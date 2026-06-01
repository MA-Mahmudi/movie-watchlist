// @vitest-environment happy-dom
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeenStatusToggle from '~/app/components/titles/SeenStatusToggle.vue'

describe('SeenStatusToggle', () => {
  it('shows "Not Seen" when value is not_seen', () => {
    const wrapper = mount(SeenStatusToggle, {
      props: { modelValue: 'not_seen' }
    })
    expect(wrapper.text()).toContain('Not Seen')
  })

  it('shows "Seen" when value is seen', () => {
    const wrapper = mount(SeenStatusToggle, {
      props: { modelValue: 'seen' }
    })
    expect(wrapper.text()).toContain('Seen')
  })

  it('shows "Not Seen" when value is null', () => {
    const wrapper = mount(SeenStatusToggle, {
      props: { modelValue: null }
    })
    expect(wrapper.text()).toContain('Not Seen')
  })

  it('emits seen when clicking not_seen', async () => {
    const wrapper = mount(SeenStatusToggle, {
      props: { modelValue: 'not_seen' }
    })
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['seen'])
  })

  it('emits not_seen when clicking seen', async () => {
    const wrapper = mount(SeenStatusToggle, {
      props: { modelValue: 'seen' }
    })
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['not_seen'])
  })

  it('disables button when loading', () => {
    const wrapper = mount(SeenStatusToggle, {
      props: { modelValue: 'not_seen', loading: true }
    })
    expect(wrapper.find('button').attributes('disabled')).toBeDefined()
  })

  it('has seen class when value is seen', () => {
    const wrapper = mount(SeenStatusToggle, {
      props: { modelValue: 'seen' }
    })
    expect(wrapper.find('button').classes()).toContain('bg-green-900/50')
  })
})
