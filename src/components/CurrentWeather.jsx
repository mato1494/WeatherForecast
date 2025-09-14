import { useEffect, useState } from 'react';
import { Alert, Box, Card, CardContent, Skeleton, Typography } from '@mui/material';
import { fetchCurrent } from '../api/weather';

export default function CurrentWeather({city}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const fetchForecast = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const res = await fetchCurrent(city.lat, city.lon);
        if (!res.ok) {
          throw new Error('天気情報の取得に失敗しました');
        }
        setData(await res.json());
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
      <Box sx={{width: '100%', height: 250}}>
        <Skeleton
          variant= "rounded"
          sx={{width: '100%', height: '100%'}}
        />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error">
        エラー: {error}
      </Alert>
    );
  }
  if (!data || !data.weather || !data.main) {
    return null;
  }
  
  return (
    <Box sx={{width: '100%', height: 250}}>
      <Card sx={{height: '100%', borderRadius: 0, boxShadow: 'none'}}>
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
          <Typography variant="h6" component="h2">現在の天気</Typography>
          <img
            src={`https://openweathermap.org/img/wn/${data.weather[0].icon.replace('n', 'd')}@2x.png`}
            alt={data.weather[0].description}
            style={{width: 100, height: 100}}
          />
          <Typography>{data.weather[0].description}</Typography>
          <Typography>気温: {Math.round(data.main.temp)}°C</Typography>
        </CardContent>
      </Card>
    </Box>
  );
}