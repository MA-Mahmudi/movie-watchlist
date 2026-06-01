// @vitest-environment happy-dom
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import RatingInput from '~/app/components/titles/RatingInput.vue'

describe('RatingInput', () => {
  it('renders 10 star buttons', () => {
    const wrapper = mount(RatingInput, {
      props: { modelValue: null }
    })
    const stars = wrapper.findAll('button')
    expect(stars.length).toBeGreaterThanOrEqual(10)
  })

  it('highlights stars up to modelValue', () => {
    const wrapper = mount(RatingInput, {
      props: { modelValue: 5 }
    })
    const stars = wrapper.findAll('button')
    for (let i = 0; i < 5; i++) {
      expect(stars[i].classes()).toContain('text-yellow-400')
    }
    expect(stars[5].classes()).toContain('text-gray-700')
  })

  it('emits update:modelValue with star number on click', async () => {
    const wrapper = mount(RatingInput, {
      props: { modelValue: null }
    })
    const stars = wrapper.findAll('button')
    await stars[6].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([7])
  })

  it('emits null when clicking the same star again', async () => {
    const wrapper = mount(RatingInput, {
      props: { modelValue: 4 }
    })
    const stars = wrapper.findAll('button')
    await stars[3].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([null])
  })

  it('shows clear button when modelValue is set', () => {
    const wrapper = mount(RatingInput, {
      props: { modelValue: 3 }
    })
    const clearBtn = wrapper.find('button:last-of-type')
    expect(clearBtn.text()).toBe('✕')
  })

  it('does not show clear button when modelValue is null', () => {
    const wrapper = mount(RatingInput, {
      props: { modelValue: null }
    })
    const clearBtn = wrapper.findAll('button')
    const lastBtn = clearBtn[clearBtn.length - 1]
    expect(lastBtn.text()).not.toBe('✕')
  })

  it('disables stars when loading', () => {
    const wrapper = mount(RatingInput, {
      props: { modelValue: 5, loading: true }
    })
    const stars = wrapper.findAll('button')
    const firstStar = stars[0]
    expect(firstStar.attributes('disabled')).toBeDefined()
  })
})
