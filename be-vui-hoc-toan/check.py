"""Một lệnh kiểm tra tất cả: build + test câu hỏi + test trình duyệt (nếu có playwright).
Chỉ in kết quả tóm tắt; khi lỗi mới in chi tiết. Chạy: python check.py   (thêm --fast để bỏ test trình duyệt)
"""
import subprocess, sys, pathlib, importlib.util
ROOT = pathlib.Path(__file__).resolve().parent
steps = [('build', [sys.executable, 'build.py']), ('câu hỏi', ['node', 'tests/test_questions.js'])]
if '--fast' not in sys.argv and importlib.util.find_spec('playwright'):
    steps += [('trò chơi', [sys.executable, 'tests/e2e_game.py']), ('bảng xếp hạng', [sys.executable, 'tests/e2e_leaderboard.py'])]
elif '--fast' not in sys.argv:
    print('· bỏ qua test trình duyệt (chưa cài playwright)')
ok = True
for name, cmd in steps:
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, encoding='utf-8')
    out = (r.stdout + r.stderr).strip()
    failed = r.returncode != 0 or ('Lỗi JS: không có' not in out and name in ('trò chơi', 'bảng xếp hạng')) or (name == 'câu hỏi' and ' 0 lỗi' not in out)
    last = out.splitlines()[-1] if out else ''
    print(('✗ ' if failed else '✓ ') + f'{name}: {last}')
    if failed:
        ok = False; print('\n'.join(out.splitlines()[-25:]))
sys.exit(0 if ok else 1)
