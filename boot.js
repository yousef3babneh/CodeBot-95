// Browsers block module imports from file URLs. The offline build also
// packs the two entry points for opening this directory by double click.
const page = document.currentScript.dataset.page
if (location.protocol === 'file:') {
  const script = document.createElement('script')
  script.src = 'offline/local.js'
  document.head.append(script)
} else {
  import('./' + page + '.js')
}
