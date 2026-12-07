
'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Badge,
  Card,
  Col,
  Container,
  Form,
  Row,
} from 'react-bootstrap';
import {
  categories,
  locations,
} from '@/lib/sampleItems';

// item information received from postgresql
type BrowseItem = {
  id: number;
  title: string;
  type: 'lost' | 'found';
  category: string;
  location: string;
  postedAt: string;
  description: string;
  status: 'active' | 'resolved';
  photos: string[];
};

const BrowsePage = () => {
  // search and filter settings
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [category, setCategory] = useState('all');
  const [location, setLocation] = useState('all');
  const [sort, setSort] = useState('newest');

  // store real items from the database
  const [items, setItems] = useState<BrowseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // track bookmarks for the current user
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [saveError, setSaveError] = useState('');

  // load the real items from postgresql
  useEffect(() => {
    let cancelled = false;

    async function loadItems() {
      try {
        const response = await fetch('/api/items', {
          cache: 'no-store',
        });

        // check that the api returned json
        const contentType = response.headers.get('content-type') || '';

        if (!contentType.includes('application/json')) {
          throw new Error(
            'The items API did not return JSON. Check src/app/api/items/route.ts.',
          );
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || 'Could not load items.',
          );
        }

        if (!cancelled) {
          setItems(data.items as BrowseItem[]);
          setError('');
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Could not load items.',
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadItems();

    return () => {
      cancelled = true;
    };
  }, []);

  // load saved items for the signed-in account
  useEffect(() => {
    let cancelled = false;

    async function loadSavedItems() {
      try {
        const response = await fetch('/api/saved-items', {
          cache: 'no-store',
        });

        // visitors can browse without signing in
        if (response.status === 401) {
          return;
        }

        const contentType = response.headers.get('content-type') || '';

        if (!contentType.includes('application/json')) {
          throw new Error(
            'The saved items API did not return JSON. Check src/app/api/saved-items/route.ts.',
          );
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || 'Could not load saved items.',
          );
        }

        if (!cancelled) {
          setSavedIds(
            (data.items as { id: number }[]).map(
              (item) => item.id,
            ),
          );
        }
      } catch (loadError) {
        if (!cancelled) {
          setSaveError(
            loadError instanceof Error
              ? loadError.message
              : 'Could not load saved items.',
          );
        }
      }
    }

    void loadSavedItems();

    return () => {
      cancelled = true;
    };
  }, []);

  // save or unsave an item in postgresql
  const toggleSavedItem = async (itemId: number) => {
    if (savingId !== null) {
      return;
    }

    const isSaved = savedIds.includes(itemId);

    setSavingId(itemId);
    setSaveError('');

    try {
      const response = await fetch('/api/saved-items', {
        method: isSaved ? 'DELETE' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ itemId }),
      });

      // prevent html error pages from causing json errors
      const contentType = response.headers.get('content-type') || '';

      if (!contentType.includes('application/json')) {
        throw new Error(
          'The saved items API is unavailable. Check src/app/api/saved-items/route.ts.',
        );
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || 'Could not update saved item.',
        );
      }

      // update the heart after the database confirms success
      setSavedIds((current) =>
        isSaved
          ? current.filter((id) => id !== itemId)
          : [...current, itemId],
      );
    } catch (saveItemError) {
      setSaveError(
        saveItemError instanceof Error
          ? saveItemError.message
          : 'Could not update saved item.',
      );
    } finally {
      setSavingId(null);
    }
  };

  // filter and sort the database items
  const filteredItems = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return items
      .filter((item) => {
        const matchesSearch =
          item.title.toLowerCase().includes(keyword) ||
          item.description.toLowerCase().includes(keyword) ||
          item.category.toLowerCase().includes(keyword) ||
          item.location.toLowerCase().includes(keyword);

        return (
          matchesSearch &&
          (type === 'all' || item.type === type) &&
          (category === 'all' || item.category === category) &&
          (location === 'all' || item.location === location)
        );
      })
      .sort((a, b) =>
        sort === 'newest'
          ? b.postedAt.localeCompare(a.postedAt)
          : a.postedAt.localeCompare(b.postedAt),
      );
  }, [items, search, type, category, location, sort]);

  // include the categories used by database items
  const availableCategories = Array.from(
    new Set([
      ...categories,
      ...items.map((item) => item.category),
    ]),
  );

  // include the locations used by database items
  const availableLocations = Array.from(
    new Set([
      ...locations,
      ...items.map((item) => item.location),
    ]),
  );

  // format a database date for display
  const formatDate = (postedAt: string) => {
    const date = new Date(postedAt);

    if (Number.isNaN(date.getTime())) {
      return 'Date unavailable';
    }

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'Pacific/Honolulu',
    });
  };

  // fallback icons for items without pictures
  const placeholderIcons: Record<string, string> = {
    'Wallets & IDs': '👛',
    Electronics: '🎧',
    'Water Bottles': '🥤',
    Bags: '🎒',
    Keys: '🔑',
    Clothing: '👕',
    'Books & Notes': '📚',
    Other: '📦',
  };

  return (
    <main
      style={{
        backgroundColor: '#f8faf9',
        minHeight: '100vh',
      }}
    >
      <Container className="py-5">
        <h1
          className="fw-bold mb-4"
          style={{ color: '#205c40' }}
        >
          Browse Lost &amp; Found Items
        </h1>

        {/* search and report button */}
        <Row className="g-3 align-items-center mb-4">
          <Col md={9}>
            <Form.Control
              type="search"
              placeholder="🔍 Search by keyword (e.g., wallet, backpack...)"
              aria-label="Search items"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              size="lg"
            />
          </Col>

          <Col md={3}>
            <Link
              href="/report"
              className="btn btn-success btn-lg w-100"
            >
              + Report an Item
            </Link>
          </Col>
        </Row>

        {/* filters */}
        <Row className="g-3 mb-4">
          <Col xs={6} md={3}>
            <Form.Select
              aria-label="Filter by type"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="all">Type: All</option>
              <option value="lost">Lost</option>
              <option value="found">Found</option>
            </Form.Select>
          </Col>

          <Col xs={6} md={3}>
            <Form.Select
              aria-label="Filter by category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="all">Category: All</option>

              {availableCategories.map((itemCategory) => (
                <option
                  key={itemCategory}
                  value={itemCategory}
                >
                  {itemCategory}
                </option>
              ))}
            </Form.Select>
          </Col>

          <Col xs={6} md={3}>
            <Form.Select
              aria-label="Filter by location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            >
              <option value="all">Location: All</option>

              {availableLocations.map((itemLocation) => (
                <option
                  key={itemLocation}
                  value={itemLocation}
                >
                  {itemLocation}
                </option>
              ))}
            </Form.Select>
          </Col>

          <Col xs={6} md={3}>
            <Form.Select
              aria-label="Sort items"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="newest">Sort: Newest</option>
              <option value="oldest">Sort: Oldest</option>
            </Form.Select>
          </Col>
        </Row>

        {/* show bookmark errors */}
        {saveError && (
          <div
            className="alert alert-warning"
            role="alert"
          >
            {saveError}

            {saveError.toLowerCase().includes('sign in') && (
              <>
                {' '}
                <Link href="/auth/signin">
                  Sign in here
                </Link>
              </>
            )}
          </div>
        )}

        {/* show database errors */}
        {error && (
          <div
            className="alert alert-danger"
            role="alert"
          >
            {error}
          </div>
        )}

        {/* loading message */}
        {loading ? (
          <p role="status">
            Loading items...
          </p>
        ) : (
          <>
            {/* item results */}
            <p className="text-muted mb-3">
              Showing {filteredItems.length} item(s)
            </p>

            <Row className="g-4">
              {filteredItems.map((item) => {
                const isSaved = savedIds.includes(item.id);

                return (
                  <Col
                    key={item.id}
                    xs={12}
                    sm={6}
                    lg={3}
                  >
                    <Card className="h-100 shadow-sm border-0">
                      {/* item photo and bookmark button */}
                      <div
                        className="d-flex align-items-center justify-content-center overflow-hidden"
                        style={{
                          height: '180px',
                          backgroundColor: '#e8f1eb',
                          position: 'relative',
                        }}
                      >
                        {/* click the photo to view item details */}
                        <Link
                          href={`/items/${item.id}`}
                          aria-label={`View ${item.title}`}
                          style={{
                            position: 'absolute',
                            inset: 0,
                            zIndex: 1,
                          }}
                        >
                          {item.photos.length > 0 ? (
                            <Image
                              src={item.photos[0]}
                              alt={item.title}
                              fill
                              sizes="(max-width: 576px) 100vw, (max-width: 992px) 50vw, 25vw"
                              style={{
                                objectFit: 'contain',
                                padding: '20px',
                                backgroundColor: '#ffffff',
                              }}
                            />
                          ) : (
                            <span
                              className="d-flex align-items-center justify-content-center h-100"
                              style={{
                                fontSize: '70px',
                              }}
                            >
                              {placeholderIcons[item.category] || '📦'}
                            </span>
                          )}
                        </Link>

                        {/* save or unsave the item */}
                        <button
                          type="button"
                          onClick={() =>
                            void toggleSavedItem(item.id)
                          }
                          disabled={savingId !== null}
                          aria-label={
                            isSaved
                              ? `Unsave ${item.title}`
                              : `Save ${item.title}`
                          }
                          aria-pressed={isSaved}
                          title={
                            isSaved
                              ? 'Remove bookmark'
                              : 'Save item'
                          }
                          style={{
                            position: 'absolute',
                            top: '10px',
                            right: '10px',
                            zIndex: 2,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '38px',
                            height: '38px',
                            border: '1px solid #d7e0d9',
                            borderRadius: '50%',
                            backgroundColor: '#ffffff',
                            color: isSaved
                              ? '#b14242'
                              : '#205c40',
                            fontSize: '24px',
                            lineHeight: 1,
                            cursor: savingId !== null
                              ? 'wait'
                              : 'pointer',
                          }}
                        >
                          {isSaved ? '♥' : '♡'}
                        </button>
                      </div>

                      {/* item information */}
                      <Card.Body>
                        <Badge
                          bg={
                            item.type === 'found'
                              ? 'success'
                              : 'warning'
                          }
                          text={
                            item.type === 'found'
                              ? undefined
                              : 'dark'
                          }
                          className="mb-2"
                        >
                          {item.type === 'found'
                            ? 'Found'
                            : 'Lost'}
                        </Badge>

                        <Link
                          href={`/items/${item.id}`}
                          className="text-decoration-none text-dark"
                        >
                          <Card.Title className="fw-bold mb-2">
                            {item.title}
                          </Card.Title>
                        </Link>

                        <Card.Text className="text-muted small mb-1">
                          📍 {item.location}
                        </Card.Text>

                        {/* show valid dates from postgresql */}
                        <Card.Text className="text-muted small mb-0">
                          🕒 {formatDate(item.postedAt)}
                        </Card.Text>
                      </Card.Body>
                    </Card>
                  </Col>
                );
              })}
            </Row>

            {/* no results message */}
            {filteredItems.length === 0 && !error && (
              <div className="text-center py-5">
                <h4>No items found</h4>

                <p className="text-muted">
                  Try changing your search or filters.
                </p>
              </div>
            )}
          </>
        )}
      </Container>
    </main>
  );
};

export default BrowsePage;
