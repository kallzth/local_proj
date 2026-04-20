import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Card, 
  CardContent, 
  Typography, 
  Select, 
  MenuItem, 
  Button,
  CircularProgress
} from '@mui/material';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import SearchIcon from '@mui/icons-material/Search';
import ThumbUpAltOutlinedIcon from '@mui/icons-material/ThumbUpAltOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import toast from 'react-hot-toast';

import { getAnalyticsData } from '../api/analyticsApi';
import MetricCard from '../components/common/MetricCard';
import CategoryPieChart from '../components/charts/CategoryPieChart';
import TrafficLineChart from '../components/charts/TrafficLineChart';

const AnalyticsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30d');

  useEffect(() => {
    loadData();
  }, [dateRange]);

  const loadData = async () => {
    setLoading(true);
    try {
      const response = await getAnalyticsData(dateRange);
      setData(response.data);
    } catch (error) {
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (!data) return;
    const csvContent = "data:text/csv;charset=utf-8,Category,Percentage\n" + 
      data.categoryDistribution.map(c => `${c.name},${c.value}`).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `analytics_report_${dateRange}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Analytic Report exported successfully');
  };

  if (loading || !data) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', minHeight: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', boxSizing: 'border-box' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="body1" color="text.secondary">
          Deep data insights covering AI inference confidence, traffic, and category density.
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            size="small"
            sx={{ 
              minWidth: 160, 
              bgcolor: '#141b2d', 
              color: '#f9fafb',
              borderRadius: 2,
              border: '1px solid rgba(255,255,255,0.05)',
              '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
              '& .MuiSelect-icon': { color: '#9ca3af' }
            }}
          >
            <MenuItem value="7d">Last 7 Days</MenuItem>
            <MenuItem value="30d">Last 30 Days</MenuItem>
            <MenuItem value="ytd">Year to Date</MenuItem>
          </Select>
          <Button 
            variant="outlined" 
            startIcon={<FileDownloadOutlinedIcon />}
            onClick={handleExport}
            sx={{ 
              bgcolor: '#141b2d', 
              color: '#f9fafb',
              border: '1px solid rgba(255,255,255,0.05)',
              textTransform: 'none',
              borderRadius: 2,
              px: 2,
              '&:hover': {
                bgcolor: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
              }
            }}
          >
            Export CSV
          </Button>
        </Box>
      </Box>

      {/* KPI Cards */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 3, mb: 3 }}>
        <MetricCard 
          title="TOTAL PLATFORM SEARCHES" 
          value={data.kpis.totalSearches.toLocaleString()} 
          change="+12% from last period" // Mock static change indicator
          icon={<SearchIcon />}
          color="#6366f1"
        />
        <MetricCard 
          title="AVG. AI CONFIDENCE" 
          value={`${data.kpis.averageConfidence}%`} 
          change="Stable"
          icon={<ThumbUpAltOutlinedIcon />}
          color="#10b981"
        />
        <MetricCard 
          title="TOP SEARCHED CATEGORY" 
          value={data.kpis.topCategory} 
          change="Consistently #1"
          icon={<CategoryOutlinedIcon />}
          color="#c084fc"
        />
        <MetricCard 
          title="ACTIVE END-USERS" 
          value={data.kpis.activeUsers.toLocaleString()} 
          change="+3% growth"
          icon={<PersonOutlineOutlinedIcon />}
          color="#8b5cf6"
        />
      </Box>

      {/* Analytics Charts */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' }, gap: 3, mb: 3 }}>
        <Card sx={{ bgcolor: '#141b2d', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 3, height: '100%' }}>
          <CardContent sx={{ p: 3, height: '100%', boxSizing: 'border-box' }}>
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" sx={{ color: '#f9fafb', fontWeight: 600, fontSize: '1.1rem' }}>Platform Traffic & API Utilization (Dual Axis)</Typography>
              <Typography variant="caption" sx={{ color: '#6b7280' }}>
                Comparing internal RAG search query volume against total raw API networking bounds.
              </Typography>
            </Box>
            <TrafficLineChart data={data.trafficData} />
          </CardContent>
        </Card>

        <Card sx={{ bgcolor: '#141b2d', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 3, height: '100%' }}>
          <CardContent sx={{ p: 3, height: '100%', boxSizing: 'border-box' }}>
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" sx={{ color: '#f9fafb', fontWeight: 600, fontSize: '1.1rem' }}>Category Density</Typography>
              <Typography variant="caption" sx={{ color: '#6b7280' }}>
                Distribution of Registered Providers by Business Classification.
              </Typography>
            </Box>
            <CategoryPieChart data={data.categoryDistribution} />
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default AnalyticsPage;
