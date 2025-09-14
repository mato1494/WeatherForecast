import { useState, lazy, Suspense } from 'react';
import { Box, Container, FormControl, InputLabel, MenuItem, Select, Skeleton, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { cities } from '../data/cities';

const CurrentWeather = lazy(() => import('./CurrentWeather'));
const EveryThreeHoursWeather = lazy(() => import('./EveryThreeHoursWeather'));
const ThreeDaysWeather = lazy(() => import('./ThreeDaysWeather'));

export default function WeatherForecast() {
    const [selectedCity, setSelectedCity] = useState(null);
    const [viewMode, setViewMode] = useState('current');
    
    return (
        <Container maxWidth= "sm" sx={{my: 2}}>
            <Typography variant="h3" component="h1" sx={{mb: 2}}>お天気アプリ</Typography>
                <Box sx={{mb: 2}}>
                    <FormControl fullWidth>
                        <InputLabel id="select-city-label" sx={visuallyHidden}>
                            都市を選択してください
                        </InputLabel>
                        <Select
                            labelId="select-city-label"
                            id="select-city"
                            name="select-city"
                            value={selectedCity?.cityName || ''}
                            onChange={e => {
                                const city = cities.find(city => city.cityName === e.target.value);
                                setSelectedCity(city || null);
                            }}
                            displayEmpty
                        >
                            <MenuItem value="" disabled>
                                都市を選択してください
                            </MenuItem>
                            {cities.map(city => (
                                <MenuItem key={city.cityName} value={city.cityName}>
                                    {city.cityName}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Box>
        
                <Box sx={{mb: 2}}>
                    <ToggleButtonGroup
                        value={viewMode}
                        onChange={(_, value) => value && setViewMode(value)}
                        exclusive
                        fullWidth
                    >
                        <ToggleButton value="current">現在の天気</ToggleButton>
                        <ToggleButton value="hours">3時間ごとの天気</ToggleButton>
                        <ToggleButton value="days">明日以降3日間の天気</ToggleButton>
                    </ToggleButtonGroup>
                </Box>
                
                <Suspense fallback={<Skeleton variant="rounded" sx={{width: '100%', height: 250}} />}>
                    {viewMode === 'current' && selectedCity && <CurrentWeather city={selectedCity} />}
                    {viewMode === 'hours' && selectedCity && <EveryThreeHoursWeather city={selectedCity} />}
                    {viewMode === 'days' && selectedCity && <ThreeDaysWeather city={selectedCity} />}
                </Suspense>
        </Container>
    );
}