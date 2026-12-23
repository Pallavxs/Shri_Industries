import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { enquiryService } from '../../services/enquiryService';

export const fetchSiteContent = createAsyncThunk(
  'content/fetchSiteContent',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await enquiryService.getSiteContent();
      return data.content;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load site content');
    }
  }
);

const contentSlice = createSlice({
  name: 'content',
  initialState: {
    data: null,
    loading: false,
    error: null,
  },
  reducers: {
    setSiteContent: (state, action) => {
      state.data = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSiteContent.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSiteContent.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchSiteContent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setSiteContent } = contentSlice.actions;
export default contentSlice.reducer;
