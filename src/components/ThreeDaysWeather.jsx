import { useEffect, useState } from 'react';
import { Alert, Card, CardContent, Grid, Skeleton, Typography } from '@mui/material';
import { toJST } from './EveryThreeHoursWeather';
import { fetchFuture } from '../api/weather';

const zeroPad = number => String(number).padStart(2, '0');
const ymdJST = date => `${date.getFullYear()}-${zeroPad(date.getMonth()+1)}-${zeroPad(date.getDate())}`;

export default function ThreeDaysWeather({city}) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const fetchForecast = async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await fetchFuture(city.lat, city.lon);
        if (!res.ok) {
          throw new Error('天気情報の取得に失敗しました');
        }        
        const jsonData = await res.json();

        const dailyMap = new Map();
        jsonData.list.forEach(item => {
          const date = toJST(item.dt_txt);
          const dateKey = ymdJST(date);
          if (!dailyMap.has(dateKey)) {
            dailyMap.set(dateKey, []);
          }
          dailyMap.get(dateKey).push(item);
        });

        const now = new Date();
        const tomorrow = ymdJST(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
        const threeDays = Array.from(dailyMap)
        .filter(([dateKey]) => dateKey >= tomorrow)
        .slice(0, 3)
        .map(([dateKey, items]) => {
          const temps = items.map(item => item.main?.temp)
          .filter(temp => typeof temp === 'number');
          const maxTemp = temps.length ? Math.round(Math.max(...temps)) : '-';
          const minTemp = temps.length ? Math.round(Math.min(...temps)) : '-';
          
          const weatherPairs = items.map(item => ({
            description: item.weather?.[0]?.description ?? '不明',
            icon: (item.weather?.[0]?.icon ?? '01d').replace('n', 'd'),
          }));
          const {description, icon} = mostFrequentPair(weatherPairs);
          const displayDate = toJST(items[0].dt_txt).toLocaleDateString('ja-JP', {month: 'long', day: 'numeric', weekday: 'short'});
          const finalIcon = description !== '不明' ? icon : 'unknown'; 
        
          return {
            dateKey,
            displayDate,
            maxTemp,
            minTemp,
            description,
            icon: finalIcon,
          };
        });
        
        setData(threeDays);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err) || '不明なエラーが発生しました');
      } finally {
        setLoading(false);
      }
    };
    
    fetchForecast();
  }, [city]);

  const mostFrequentPair = array => {
    const frequentMap = new Map();
    
    for (const {description, icon} of array) {
      const key = `${description}|${icon}`;
      frequentMap.set(key, (frequentMap.get(key) || 0) + 1);
    }
  
    let maxKey = '';
    let maxCount = 0;
  
    for (const [key, count] of frequentMap) {
      if (count > maxCount) {
        maxKey = key;
        maxCount = count;
      }
    }

    const [mostDesc, mostIcon] = maxKey.split('|');
    
    return {description: mostDesc, icon: mostIcon};
  };
  
  if (loading) {
    return (
      <Grid container spacing={2}>
        {[...Array(3)].map((_, i) => (
          <Grid size= {{xs: 12, md: 4}} key={i}>
            <Skeleton
              variant="rounded"
              sx={{height: 250}}
            />
          </Grid>
        ))}
      </Grid>
    );
  }

  if (error) {
    return (
      <Alert severity="error">
        エラー: {error}
      </Alert>
    );
  }

  if (data.length === 0) {
    return null;
  }

  return (
    <Grid container spacing={2}>
      {data.map(item => (
        <Grid size={{xs: 12, md: 4}} key={item.dateKey}>
          <Card sx={{height: 250, borderRadius: 0, boxShadow: 'none'}}>
            <CardContent
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                textAlign: 'center', 
                border: '1px solid #ccc',
                borderRadius: 2,
              }}
            >
              <Typography variant="h6" component="h2">{item.displayDate}</Typography>
              <img
                src={item.description !== '不明' ? `https://openweathermap.org/img/wn/${item.icon}@2x.png` : undefined}
                alt={item.description !== '不明' ? item.description : ''}
                style={{width: 100, height: 100, display: item.description !== '不明' ? 'block' : 'none'}}
              />
              <Typography>{item.description}</Typography>
              <Typography>最高気温: {item.maxTemp}°C</Typography>
              <Typography>最低気温: {item.minTemp}°C</Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}