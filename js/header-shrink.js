/* global KEEP */

KEEP.initHeaderShrink = () => {
  KEEP.utils.headerShrink = {
    headerWrapperDom: null,
    isHeaderShrink: false,
    headerHeight: 70,
    drawerMenuListDom: document.querySelector('.header-drawer .drawer-menu-list'),
    windowMaskDom: document.querySelector('.window-mask'),

    init() {
      this.headerWrapperDom = document.querySelector('.header-wrapper')
      if (this.headerWrapperDom) {
        this.headerHeight = this.headerWrapperDom.getBoundingClientRect().height
      }
    },

    headerShrink() {
      const fullPageHeight = KEEP.utils.getFullPageHeight()
      if (fullPageHeight < window.innerHeight + 2 * this.headerHeight) {
        return
      }

      const scrollTop = KEEP.utils.getScrollTop()
      const isHeaderTransparent =
        KEEP.theme_config?.first_screen?.enable === true &&
        !window.location.pathname.includes('/page/')

      if (!this.isHeaderShrink && scrollTop > this.headerHeight) {
        this.isHeaderShrink = true
        document.body.classList.add('header-shrink')
        if (isHeaderTransparent) {
          this.headerWrapperDom.classList.add('transparent-2')
        }
      } else if (this.isHeaderShrink && scrollTop <= this.headerHeight) {
        this.isHeaderShrink = false
        document.body.classList.remove('header-shrink')
        if (isHeaderTransparent) {
          this.headerWrapperDom.classList.remove('transparent-2')
        }
      }
    },

    cleanHeaderShrink() {
      document.body.classList.remove('header-shrink')
      this.isHeaderShrink = false
    },

    sideToolsBarShowHandle() {
      const scrollTop = KEEP.utils.getScrollTop()
      const sideToolsDom = document.querySelector('.side-tools .side-tools-container')
      if (scrollTop > this.headerHeight / 2) {
        sideToolsDom.classList.add('show')
      } else {
        sideToolsDom.classList.remove('show')
      }
    },

    toggleHeaderDrawerShow() {
      const button = document.querySelector('.menu-bar')
      const drawer = document.querySelector('.header-drawer')
      const setOpen = (open, restore = false) => {
        document.body.classList.toggle('show-header-drawer', open)
        drawer.inert = !open
        button.setAttribute('aria-expanded', String(open))
        if (open) drawer.querySelector('a')?.focus({ preventScroll: true })
        else if (restore) button.focus({ preventScroll: true })
      }
      button.addEventListener('click', () => setOpen(!document.body.classList.contains('show-header-drawer')))
      this.windowMaskDom.addEventListener('click', () => setOpen(false, true))
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && document.body.classList.contains('show-header-drawer')) setOpen(false, true)
      })
      this.drawerMenuListDom.addEventListener('click', event => {
        if (event.target.closest('.not-sub-menu, .sub-menu-item')) setOpen(false)
      })
      document.querySelector('.header-wrapper .left').addEventListener('click', () => setOpen(false))
      document.querySelectorAll('.search-popup-trigger').forEach(trigger => {
        trigger.addEventListener('click', () => setOpen(false))
      })
    },

    // menu nav jump handle
    menuNavJumpHandle() {
      const menuLabels = this.drawerMenuListDom.querySelectorAll('.has-sub-menu .drawer-menu-label')
      menuLabels.forEach((menu) => {
        menu.addEventListener('click', () => {
          menu.parentElement.classList.toggle('show-sub-menu')
        })
      })
    }
  }
  KEEP.utils.headerShrink.init()
  KEEP.utils.headerShrink.headerShrink()
  KEEP.utils.headerShrink.toggleHeaderDrawerShow()
  KEEP.utils.headerShrink.menuNavJumpHandle()
  KEEP.utils.headerShrink.cleanHeaderShrink()
}
