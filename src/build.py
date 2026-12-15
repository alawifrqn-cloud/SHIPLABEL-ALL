import pathlib
d=pathlib.Path(__file__).parent
shell=(d/'shell.html').read_text()
data=(d/'data_pricelist.html').read_text().strip()+'\n'+(d/'data_builtin.html').read_text().strip()+'\n'
app=(d/'core.js').read_text()+(d/'ui.js').read_text()
(d.parent/'index.html').write_text(shell+data+'<script>\n'+app+'</script>\n</body>\n</html>\n')
print('ok')
