/* global KEEP */

KEEP.initLocalSearch = () => {
  // Search DB path
  let searchPath = KEEP.hexo_config.path
  if (!searchPath) {
    // Search DB path
    console.warn('`hexo-generator-searchdb` plugin is not installed!')
    return
  }

  // Popup Window
  let isfetched = false
  let datas
  let searchRequest = 0
  let loading = false
  let opener
  const overlay = document.querySelector('.search-pop-overlay')
  let isXml = true
  if (searchPath.length === 0) {
    searchPath = 'search.xml'
  } else if (searchPath.endsWith('json')) {
    isXml = false
  }
  const searchInputDom = document.querySelector('.search-input')
  const resultContent = document.getElementById('search-result')

  const getIndexByWord = (word, text, caseSensitive) => {
    let wordLen = word.length
    if (wordLen === 0) return []
    let startPosition = 0
    let position = []
    let index = []
    if (!caseSensitive) {
      text = text.toLowerCase()
      word = word.toLowerCase()
    }
    while ((position = text.indexOf(word, startPosition)) > -1) {
      index.push({ position, word })
      startPosition = position + wordLen
    }
    return index
  }

  // Merge hits into slices
  const mergeIntoSlice = (start, end, index, searchText) => {
    let item = index[index.length - 1]
    let { position, word } = item
    let hits = []
    let searchTextCountInSlice = 0
    while (position + word.length <= end && index.length !== 0) {
      if (word === searchText) {
        searchTextCountInSlice++
      }
      hits.push({
        position,
        length: word.length
      })
      let wordEnd = position + word.length

      // Move to next position of hit
      index.pop()
      while (index.length !== 0) {
        item = index[index.length - 1]
        position = item.position
        word = item.word
        if (wordEnd > position) {
          index.pop()
        } else {
          break
        }
      }
    }
    return {
      hits,
      start,
      end,
      searchTextCount: searchTextCountInSlice
    }
  }

  // Highlight title and content
  const highlightKeyword = (text, slice) => {
    let result = ''
    let prevEnd = slice.start
    slice.hits.forEach((hit) => {
      result += text.substring(prevEnd, hit.position)
      let end = hit.position + hit.length
      result += `<b class="search-keyword">${text.substring(hit.position, end)}</b>`
      prevEnd = end
    })
    result += text.substring(prevEnd, slice.end)
    return result
  }

  const inputEventFunction = () => {
    if (!isfetched) return
    let searchText = searchInputDom.value.trim().toLowerCase()
    let keywords = searchText.split(/[-\s]+/)
    if (keywords.length > 1) {
      keywords.push(searchText)
    }
    let resultItems = []
    if (searchText.length > 0) {
      // Perform local searching
      datas.forEach(({ title, content, url }) => {
        let titleInLowerCase = title.toLowerCase()
        let contentInLowerCase = content.toLowerCase()
        let indexOfTitle = []
        let indexOfContent = []
        let searchTextCount = 0
        keywords.forEach((keyword) => {
          indexOfTitle = indexOfTitle.concat(getIndexByWord(keyword, titleInLowerCase, false))
          indexOfContent = indexOfContent.concat(getIndexByWord(keyword, contentInLowerCase, false))
        })

        // Show search results
        if (indexOfTitle.length > 0 || indexOfContent.length > 0) {
          let hitCount = indexOfTitle.length + indexOfContent.length
          // Sort index by position of keyword
          ;[indexOfTitle, indexOfContent].forEach((index) => {
            index.sort((itemLeft, itemRight) => {
              if (itemRight.position !== itemLeft.position) {
                return itemRight.position - itemLeft.position
              }
              return itemLeft.word.length - itemRight.word.length
            })
          })

          let slicesOfTitle = []
          if (indexOfTitle.length !== 0) {
            let tmp = mergeIntoSlice(0, title.length, indexOfTitle, searchText)
            searchTextCount += tmp.searchTextCountInSlice
            slicesOfTitle.push(tmp)
          }

          let slicesOfContent = []
          while (indexOfContent.length !== 0) {
            let item = indexOfContent[indexOfContent.length - 1]
            let { position, word } = item
            // Cut out 100 characters
            let start = position - 20
            let end = position + 80
            if (start < 0) {
              start = 0
            }
            if (end < position + word.length) {
              end = position + word.length
            }
            if (end > content.length) {
              end = content.length
            }
            let tmp = mergeIntoSlice(start, end, indexOfContent, searchText)
            searchTextCount += tmp.searchTextCountInSlice
            slicesOfContent.push(tmp)
          }

          // Sort slices in content by search text's count and hits' count
          slicesOfContent.sort((sliceLeft, sliceRight) => {
            if (sliceLeft.searchTextCount !== sliceRight.searchTextCount) {
              return sliceRight.searchTextCount - sliceLeft.searchTextCount
            } else if (sliceLeft.hits.length !== sliceRight.hits.length) {
              return sliceRight.hits.length - sliceLeft.hits.length
            }
            return sliceLeft.start - sliceRight.start
          })

          // Limit search result length
          const upperBound = 1
          slicesOfContent = slicesOfContent.slice(0, upperBound)

          let resultItem = ''

          if (slicesOfTitle.length !== 0) {
            resultItem += `<li><a href="${url}" class="search-result-title">${highlightKeyword(
              title,
              slicesOfTitle[0]
            )}</a>`
          } else {
            resultItem += `<li><a href="${url}" class="search-result-title">${title}</a>`
          }

          slicesOfContent.forEach((slice) => {
            resultItem += `<a href="${url}"><p class="search-result">${highlightKeyword(
              content,
              slice
            )}...</p></a>`
          })

          resultItem += '</li>'
          resultItems.push({
            item: resultItem,
            id: resultItems.length,
            hitCount,
            searchTextCount
          })
        }
      })
    }
    if (keywords.length === 1 && keywords[0] === '') {
      resultContent.innerHTML = '<div id="no-result"><i class="fas fa-search fa-5x"></i></div>'
    } else if (resultItems.length === 0) {
      resultContent.innerHTML = '<div id="no-result"><i class="fas fa-box-open fa-5x"></i></div>'
    } else {
      resultItems.sort((resultLeft, resultRight) => {
        if (resultLeft.searchTextCount !== resultRight.searchTextCount) {
          return resultRight.searchTextCount - resultLeft.searchTextCount
        } else if (resultLeft.hitCount !== resultRight.hitCount) {
          return resultRight.hitCount - resultLeft.hitCount
        }
        return resultRight.id - resultLeft.id
      })
      let searchResultList = '<ul class="search-result-list">'
      resultItems.forEach((result) => {
        searchResultList += result.item
      })
      searchResultList += '</ul>'
      resultContent.innerHTML = searchResultList
      window.pjax && window.pjax.refresh(resultContent)
    }
  }

  const fetchData = () => {
    const request = ++searchRequest
    loading = true
    isfetched = false
    resultContent.innerHTML = '<div id="no-result"><i class="fas fa-spinner fa-pulse fa-5x fa-fw"></i></div>'
    const language = window.SiteLanguage?.getLanguage() || 'zh-CN'
    const localized = language !== 'zh-CN'
    const path = localized ? `i18n/search-${language}.json` : searchPath
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 15000)
    return fetch(KEEP.hexo_config.root + path, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Search index unavailable')
        return response.text()
      })
      .then((res) => {
        if (request !== searchRequest) return
        // Get the contents from search data
        const xml = isXml && !localized ? new DOMParser().parseFromString(res, 'text/xml') : null
        if (xml?.querySelector('parsererror')) throw new Error('Invalid search XML')
        datas = xml
          ? [...xml.querySelectorAll('entry')].map(
              (element) => {
                return {
                  title: element.querySelector('title').textContent,
                  content: element.querySelector('content').textContent,
                  url: element.querySelector('url').textContent
                }
              }
            )
          : JSON.parse(res)
        // Only match posts with not empty titles
        datas = datas
          .filter((data) => data.title)
          .map((data) => {
            data.title = data.title.trim()
            data.content = data.content ? data.content.trim().replace(/<[^>]+>/g, '') : ''
            data.url = decodeURIComponent(data.url).replace(/\/{2,}/g, '/')
            return data
          })
        loading = false
        isfetched = true
        inputEventFunction()
      })
      .catch(() => {
        if (request !== searchRequest) return
        loading = false
        isfetched = false
        resultContent.innerHTML = '<div id="no-result" class="search-error"><div role="alert">搜索加载失败，请重试。</div><button type="button" class="search-retry">重试</button></div>'
        resultContent.querySelector('button').addEventListener('click', () => {
          searchInputDom.focus()
          fetchData()
        })
      })
      .finally(() => clearTimeout(timeout))
  }

  const preload = KEEP.theme_config?.local_search?.preload === true
  document.addEventListener('site:language', () => {
    ++searchRequest
    loading = false
    isfetched = false
    if (overlay.classList.contains('active') || preload) fetchData()
  })
  if (preload) fetchData()

  searchInputDom.addEventListener('input', inputEventFunction)
  document.querySelectorAll('.search-popup-trigger').forEach(element => {
    element.addEventListener('click', () => {
      opener = element
      document.body.style.overflow = 'hidden'
      overlay.classList.add('active')
      searchInputDom.focus({ preventScroll: true })
      if (!isfetched && !loading) fetchData()
    })
  })

  // Monitor main search box
  const onPopupClose = () => {
    if (!overlay.classList.contains('active')) return
    document.body.style.overflow = ''
    overlay.classList.remove('active')
    opener?.focus({ preventScroll: true })
  }

  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) {
      onPopupClose()
    }
  })
  document.querySelector('.search-input-field-pre').addEventListener('click', () => {
    searchInputDom.value = ''
    searchInputDom.focus()
    inputEventFunction()
  })
  document.querySelector('.close-popup-btn').addEventListener('click', onPopupClose)
  window.addEventListener('pjax:success', onPopupClose)
  overlay.addEventListener('keydown', event => {
    if (event.key === 'Escape') onPopupClose()
    if (event.key !== 'Tab') return
    const items = overlay.querySelectorAll('button, input, a[href]')
    const first = items[0]
    const last = items[items.length - 1]
    if (event.target === (event.shiftKey ? first : last)) {
      event.preventDefault()
      const target = event.shiftKey ? last : first
      target.focus()
    }
  })
}
