"""훈 님이 들려준 게임: 가게 안에 보이는 것 하나를 정하고 힌트로 맞히는 '이 안에 있다'. 여러 번 돌려도 결과가 같다."""
import json, pathlib
P = pathlib.Path(__file__).resolve().parent / 'games.json'; D = json.loads(P.read_text(encoding='utf-8'))
OLD = {x['id']: x for x in D['GAMES']}
g = dict(id='in-this-room', name='이 안에 있다', one='가게 안에 보이는 것 하나, 힌트로 맞혀요',
         sit=['friends', 'campus', 'work', 'reunion', 'couples', 'family', 'kids'], min=3, max=10, gen='both', level=1, nonalc=True, time='5분',
         cards=['한 사람이 지금 자리에서 보이는 것 하나를 속으로 정해요. 가게 안에 있는 것이면 무엇이든 돼요.',
                '출제자가 힌트를 하나 줘요. 색깔, 크기, 첫 글자 가운데 하나예요.',
                '알 것 같은 사람은 출제자 귀에 대고 속삭여요. 맞히면 빠지고, 틀리면 다음 힌트를 기다려요.',
                '한 바퀴마다 힌트가 하나씩 늘어요. 끝까지 못 맞힌 마지막 한 사람이 걸려요.'],
         variant='시끄러운 가게에서는 속삭이는 대신 휴대폰에 답을 적어 출제자에게만 보여 줘요.',
         ex=['출제자가 벽에 걸린 시계를 정하고 "동그란 것"이라고 말해요.', 'A가 "접시?"라고 속삭였지만 틀렸어요. B는 "시계?"로 맞혀서 빠져요.', '힌트가 늘어도 끝까지 못 맞힌 D가 걸려요.'],
         var=[{'q': '출제자가 고른 것이 자리에서 안 보인다면?', 'a': '모두가 앉은 자리에서 보이는 것만 돼요. 안 보이는 것을 골랐으면 출제자가 걸려요.'},
              {'q': '힌트 하나에 몇 번 말할 수 있나요?', 'a': '한 번만 속삭일 수 있어요. 틀리면 다음 힌트까지 기다려요.'},
              {'q': '힌트를 다 줬는데 둘 이상 남았다면?', 'a': '남은 사람끼리 가위바위보로 정해요.'}],
         modes={'mild': '걸리는 사람 없이, 맨 먼저 맞힌 사람이 다음 출제자가 돼요.', 'comic': '힌트를 말 대신 몸짓으로만 줘요.'},
         kind='quiz', play='rhythm',
         talk=[{'who': '출제자', 'say': '"정했어. 힌트 하나, 동그란 것!"'}, {'who': 'A', 'say': '귀에 대고 "접시?"'}, {'who': '출제자', 'say': '"땡."'},
               {'who': 'B', 'say': '귀에 대고 "저 시계?"'}, {'who': '출제자', 'say': '"정답! B는 빠져."'}, {'who': '모두', 'say': '"힌트 하나 더!"'}],
         pens={'standard': '끝까지 못 맞힌 사람이 한 잔.', 'mild': '끝까지 못 맞힌 사람이 벌칙 카드 한 장.', 'comic': '걸린 사람은 정답이었던 물건을 30초 동안 홍보해요.'},
         poll={'q': '다음 출제자는?', 'a': '맨 먼저 맞힌 사람', 'b': '앉은 순서대로'},
         penalties=['정답이었던 물건으로 삼행시 짓기', '지금 보이는 것 다섯 가지 빨리 말하기', '다음 판 출제자 하기', '맨 먼저 맞힌 사람에게 박수 쳐 주기', '눈 감고 가게 안 물건 세 가지 말하기', '다음 판에는 힌트를 하나 늦게 듣기'],
         how=[{'tag': '휴대폰 없이', 'text': '출제자가 정답을 휴대폰 메모에 미리 적어 두면, 나중에 말을 바꿨다는 시비가 없어요.'},
              {'tag': '걸렸을 때만', 'text': '끝까지 못 맞힌 사람만 휴대폰을 집어 벌칙 한 장을 뽑아요.'}])
for k in ('video', 'poster', 'cuts'):
    if g['id'] in OLD and k in OLD[g['id']]: g[k] = OLD[g['id']][k]
D['GAMES'] = [x for x in D['GAMES'] if x['id'] != g['id']] + [g]
P.write_text(json.dumps(D, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print('games', len(D['GAMES']), {s['id']: sum(1 for x in D['GAMES'] if s['id'] in x['sit']) for s in D['SITS']}, sum(1 for x in D['GAMES'] if x['kind'] == 'quiz'))
