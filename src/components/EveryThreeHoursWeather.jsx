import { useEffect, useState } from 'react';
import { Alert, Card, CardContent, Grid, Skeleton, Typography } from '@mui/material';
import { fetchFuture } from '../api/weather';

export function toJST(utcString) {
  return new Date(new Date(utcString).getTime() + 9 * 60 * 60 * 1000);
}

function formatDateAndTime(utcString) {
  const jst = toJST(utcString);
  const date = jst.toLocaleDateString('ja-JP', {month: 'numeric', day: 'numeric'});
  const time = jst.toLocaleTimeString('ja-JP', {hour: '2-digit', minute: '2-digit', hour12: false});
  return `${date} ${time}`;
}

export default function EveryThreeHoursWeather({city}) {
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
        const slicedJsonData = jsonData.list.slice(0, 8);
        setData(slicedJsonData);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err) || '不明なエラーが発生しました');
      } finally {
        setLoading(false);
      }
    };
    
    fetchForecast();
  }, [city]);

  if (loading) {
    return (
      <Grid container spacing={2}>
        {[...Array(8)].map((_, i) => (
          <Grid size={{xs: 12, md: 3}} key={i}>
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
        <Grid size={{xs: 12, md: 3}} key={item.dt_txt}>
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
              <Typography variant="h6" component="h2">{formatDateAndTime(item.dt_txt)}</Typography>
              <img
                src={`https://openweathermap.org/img/wn/${item.weather[0].icon.replace('n', 'd')}@2x.png`}
                alt={item.weather[0].description}
                style={{width: 100, height: 100}}
              />
              <Typography>{item.weather[0].description}</Typography>
              <Typography>気温: {Math.round(item.main.temp)}°C</Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}