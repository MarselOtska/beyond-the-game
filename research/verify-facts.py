from bs4 import BeautifulSoup
import requests,json,concurrent.futures as f
sources={
'early':'https://www.britannica.com/biography/Cristiano-Ronaldo',
'origin':'https://bomdia.ch/cristiano-ronaldo-do-inicio-humilde-a-grandeza-no-futebol/',
'lisbon':'https://www.sporting.pt/en/club/history/legends/cristiano-ronaldo',
'debut':'https://www.theguardian.com/football/2003/aug/17/match.sport5',
'united':'https://www.manutd.com/en/players-and-staff/detail/cristiano-ronaldo',
'madrid':'https://www.realmadrid.com/en-US/the-club/history/football-legends/cristiano-ronaldo-dos-santos-aveiro',
'turin':'https://www.theguardian.com/football/2019/mar/12/juventus-atletico-madrid-champions-league-last-16-second-leg-match-report',
'portugal':'https://www.bbc.com/sport/football/36696772',
'sochi':'https://www.bbc.com/sport/football/44408323',
'doha':'https://www.theguardian.com/football/2022/nov/24/portugal-ghana-world-cup-group-h-match-report',
'return':'https://www.bbc.com/sport/football/58437003',
'overhead':'https://www.bbc.com/sport/football/43636379',
'triumph':'https://news.bbc.co.uk/sport2/hi/football/europe/7406252.stm',
'sporting':'https://www.fourfourtwo.com/features/cristiano-ronaldo-portugal-100th-goal-international-record-man-utd-real-madrid-juventus-sweden-ali-daei'}
def check(pair):
 k,u=pair
 try:
  r=requests.get(u,timeout=15);s=BeautifulSoup(r.content,'html.parser');t=' '.join(s.stripped_strings)
  open('/tmp/btg-'+k,'w').write(t)
  return k,dict(status=r.status_code,title=s.title.get_text(strip=True) if s.title else '',url=u,size=len(t))
 except Exception as e:return k,dict(status=0,title=str(e),url=u)
with f.ThreadPoolExecutor(4) as pool:
 d=dict(pool.map(check,sources.items()));json.dump(d,open('research/citations.json','w'),indent=2);print([(k,v['status'],v.get('size')) for k,v in d.items()])
