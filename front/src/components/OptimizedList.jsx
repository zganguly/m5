import { useState, useEffect, useMemo, useCallback, memo, useRef } from 'react';
import { FixedSizeList } from 'react-window';

// This optimized component uses React.memo, useMemo, useCallback, and react-window for virtualization
// It only renders visible rows, making it much faster than the unoptimized version
// Loads 25 records at a time with infinite scroll and includes search functionality

const OptimizedTableRow = memo(({ index, style, data }) => {
  const item = data.items[index];
  
  return (
    <div style={style}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '60px 80px 150px 150px 80px 100px 120px 150px 120px 120px',
          padding: '10px',
          borderBottom: '1px solid #ddd',
          backgroundColor: index % 2 === 0 ? '#f9f9f9' : '#fff',
          fontSize: '14px',
          color: '#000'
        }}
      >
        <div style={{ padding: '5px', color: '#000' }}>{item.sn || '-'}</div>
        <div style={{ padding: '5px', color: '#000' }}>{item.id || '-'}</div>
        <div style={{ padding: '5px', color: '#000' }}>{item.name || '-'}</div>
        <div style={{ padding: '5px', color: '#000' }}>{item.relative_name || '-'}</div>
        <div style={{ padding: '5px', color: '#000' }}>{item.gender || '-'}</div>
        <div style={{ padding: '5px', color: '#000' }}>{item.epic_id || '-'}</div>
        <div style={{ padding: '5px', color: '#000' }}>{item.district || '-'}</div>
        <div style={{ padding: '5px', color: '#000' }}>{item.eng_name || '-'}</div>
        <div style={{ padding: '5px', color: '#000' }}>{item.mobile_no || '-'}</div>
        <div style={{ padding: '5px', color: '#000' }}>{item.ac_name || '-'}</div>
      </div>
    </div>
  );
});

OptimizedTableRow.displayName = 'OptimizedTableRow';

function OptimizedList() {
  const [allItems, setAllItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const listRef = useRef(null);

  useEffect(() => {
    loadData(1);
  }, []);

  const loadData = useCallback(async (pageNum) => {
    try {
      const response = await fetch(`/api/data?page=${pageNum}`);
      const result = await response.json();
      
      if (result.data && result.data.length > 0) {
        setAllItems(prev => [...prev, ...result.data]);
        setHasMore(pageNum < result.totalPages);
        setPage(pageNum + 1);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error loading data:', error);
      setLoading(false);
    }
  }, []);

  const onItemsRendered = useCallback(({ visibleStopIndex }) => {
    if (visibleStopIndex >= allItems.length - 5 && !loading && hasMore) {
      setLoading(true);
      loadData(page);
    }
  }, [allItems.length, loading, hasMore, loadData, page]);

  const filteredItems = useMemo(() => {
    if (!searchTerm) return allItems;
    
    const searchLower = searchTerm.toLowerCase();
    return allItems.filter(item => {
      return (
        (item.id && item.id.toString().includes(searchLower)) ||
        (item.sn && item.sn.toString().includes(searchLower)) ||
        (item.name && item.name.toLowerCase().includes(searchLower)) ||
        (item.relative_name && item.relative_name.toLowerCase().includes(searchLower)) ||
        (item.gender && item.gender.toLowerCase().includes(searchLower)) ||
        (item.epic_id && item.epic_id.toString().includes(searchLower)) ||
        (item.district && item.district.toLowerCase().includes(searchLower)) ||
        (item.eng_name && item.eng_name.toLowerCase().includes(searchLower)) ||
        (item.mobile_no && item.mobile_no.toString().includes(searchLower)) ||
        (item.ac_name && item.ac_name.toLowerCase().includes(searchLower))
      );
    });
  }, [allItems, searchTerm]);

  const sortedItems = useMemo(() => {
    return [...filteredItems].sort((a, b) => {
      return (a.sn || 0) - (b.sn || 0);
    });
  }, [filteredItems]);

  const itemData = useMemo(() => ({
    items: sortedItems
  }), [sortedItems]);

  const handleSearchChange = useCallback((e) => {
    setSearchTerm(e.target.value);
  }, []);

  return (
    <div style={{ padding: '20px' }}>
      <h2>Data Table</h2>
      
      <div style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Search by any field..."
          value={searchTerm}
          onChange={handleSearchChange}
          style={{
            width: '100%',
            padding: '10px',
            fontSize: '16px',
            border: '1px solid #ddd',
            borderRadius: '4px'
          }}
        />
      </div>

      <p>Total items loaded: {allItems.length}</p>
      <p>Filtered items: {sortedItems.length}</p>
      
      <div style={{ border: '1px solid #ddd', borderRadius: '4px', overflow: 'hidden' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '60px 80px 150px 150px 80px 100px 120px 150px 120px 120px',
          padding: '12px',
          backgroundColor: '#f5f5f5',
          fontWeight: 'bold',
          borderBottom: '2px solid #ddd',
          fontSize: '14px',
          position: 'sticky',
          top: 0,
          zIndex: 10,
          color: '#000'
        }}>
          <div style={{ padding: '5px', color: '#000' }}>SN</div>
          <div style={{ padding: '5px', color: '#000' }}>ID</div>
          <div style={{ padding: '5px', color: '#000' }}>Name</div>
          <div style={{ padding: '5px', color: '#000' }}>Relative Name</div>
          <div style={{ padding: '5px', color: '#000' }}>Gender</div>
          <div style={{ padding: '5px', color: '#000' }}>Epic ID</div>
          <div style={{ padding: '5px', color: '#000' }}>District</div>
          <div style={{ padding: '5px', color: '#000' }}>English Name</div>
          <div style={{ padding: '5px', color: '#000' }}>Mobile No</div>
          <div style={{ padding: '5px', color: '#000' }}>AC Name</div>
        </div>

        {sortedItems.length > 0 ? (
          <FixedSizeList
            ref={listRef}
            height={600}
            itemCount={sortedItems.length}
            itemSize={50}
            width="100%"
            itemData={itemData}
            onItemsRendered={onItemsRendered}
          >
            {OptimizedTableRow}
          </FixedSizeList>
        ) : (
          <div style={{ padding: '20px', textAlign: 'center' }}>
            {loading ? 'Loading...' : 'No items to display'}
          </div>
        )}

        {loading && sortedItems.length > 0 && (
          <div style={{ padding: '20px', textAlign: 'center' }}>
            Loading more data...
          </div>
        )}

        {!hasMore && sortedItems.length > 0 && (
          <div style={{ padding: '20px', textAlign: 'center' }}>
            All data loaded!
          </div>
        )}
      </div>
    </div>
  );
}

export default OptimizedList;

