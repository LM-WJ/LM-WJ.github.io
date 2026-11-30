/* global KEEP */

KEEP.initBack2Top = () => {
  KEEP.utils.back2Top = {
    back2TopBtn: document.querySelector('.tool-scroll-to-top'),

    back2top() {
      window.anime({
        targets: document.scrollingElement,
        easing: 'easeOutExpo',
        scrollTop: 0
      })
    },

    initBack2Top() {
      this.back2TopBtn &&
        this.back2TopBtn.addEventListener('click', () => {
          this.back2top()
        })
    }
  }

  KEEP.utils.back2Top.initBack2Top()
}
