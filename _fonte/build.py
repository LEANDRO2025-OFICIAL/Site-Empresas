#!/usr/bin/env python3
"""Gera ../index.html a partir de template.html e config.py. Uso: python3 _fonte/build.py"""
import os, html, importlib.util
D = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('config', os.path.join(D, 'config.py'))
c = importlib.util.module_from_spec(spec); spec.loader.exec_module(c)
t = open(os.path.join(D, 'template.html'), encoding='utf-8').read()
clientes = ''.join(f'<span class="pill">{html.escape(n)}</span>' for n in c.CLIENTES)
for k, v in {'VALOR': c.VALOR_ARREMATADO, 'CONTRATOS': c.CONTRATOS, 'ANOS': c.ANOS, 'EMAIL': c.EMAIL,
             'WHATS': c.WHATS, 'TEL': c.TEL, 'CLIENTES': clientes, 'NCLIENTES': str(len(c.CLIENTES))}.items():
    t = t.replace('{{' + k + '}}', v)
assert '{{' not in t
open(os.path.join(D, '..', 'index.html'), 'w', encoding='utf-8').write(t)
print('ok')
