
'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import RewardBadge from '@/components/RewardBadge';
import Link from 'next/link';
import {
  Bell,
  Bookmark,
  BoxSeam,
  CheckCircle,
  ChevronRight,
  Gear,
  GeoAlt,
  PlusLg,
  Search,
  Trash3,
} from 'react-bootstrap-icons';
import LafLogo from '@/components/LafLogo';
import styles from './dashboard.module.css';

// dashboard sections
type Tab = 'posts' | 'saved' | 'notifications' | 'settings';

// item information displayed on the dashboard
type Post = {
  id: number;
  name: string;
  type: 'Lost' | 'Found';
  location: string;
  date: string;
  status: 'Active' | 'Resolved';
  image: string;
  reward: number | null;
};

// item information received from the database
type DatabaseItem = {
  id: number;
  title: string;
  type: 'lost' | 'found';
  location: string;
  postedAt: string;
  status: 'active' | 'resolved';
  photos: string[];
  reward: number | null;
};

// notification information displayed on the dashboard
type Notification = {
  id: number;
  title: string;
  description: string;
  time: string;
  read: boolean;
  itemId: number | null;
};

// notification information received from the database
type DatabaseNotification = {
  id: number;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  itemId: number | null;
};

// saved items displayed on the dashboard
type SavedItem = {
  id: number;
  name: string;
  location: string;
  image: string;
};

// sidebar navigation options
const menu = [
  { id: 'posts' as Tab, label: 'My posts', icon: BoxSeam },
  { id: 'saved' as Tab, label: 'Saved items', icon: Bookmark },
  { id: 'notifications' as Tab, label: 'Notifications', icon: Bell },
  { id: 'settings' as Tab, label: 'Settings', icon: Gear },
];

export default function DashboardPage() {
  // controls the selected dashboard section
  const [activeTab, setActiveTab] = useState<Tab>('posts');

  // stores posts retrieved from the database
  const [posts, setPosts] = useState<Post[]>([]);

  // tracks post loading and deletion
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [deletingPostId, setDeletingPostId] = useState<number | null>(
    null,
  );

  // displays errors when posts cannot be loaded or deleted
  const [postsError, setPostsError] = useState('');

  // stores saved items retrieved from the database
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
  const [loadingSavedItems, setLoadingSavedItems] = useState(true);
  const [savedItemsError, setSavedItemsError] = useState('');
  const [removingSavedId, setRemovingSavedId] = useState<number | null>(
    null,
  );

  // stores notifications retrieved from the database
  const [notifications, setNotifications] = useState<Notification[]>(
    [],
  );

  // tracks notification loading and updates
  const [loadingNotifications, setLoadingNotifications] =
    useState(true);

  const [updatingNotifications, setUpdatingNotifications] =
    useState(false);

  // displays notification errors
  const [notificationError, setNotificationError] = useState('');

  // load posts belonging to the signed-in user
  useEffect(() => {
    let cancelled = false;

    async function loadPosts() {
      try {
        const response = await fetch('/api/my-items', {
          cache: 'no-store',
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || 'Could not load your posts.',
          );
        }

        // convert database records into dashboard cards
        const formattedPosts: Post[] = (
          data.items as DatabaseItem[]
        ).map((item) => ({
          id: item.id,
          name: item.title,
          type: item.type === 'lost' ? 'Lost' : 'Found',
          location: item.location,
          date: new Date(item.postedAt).toLocaleDateString(
            'en-US',
            {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
              timeZone: 'Pacific/Honolulu',
            },
          ),
          status:
            item.status === 'active' ? 'Active' : 'Resolved',

          // show the item photo or a neutral placeholder
          image:
            item.photos.find((photo) =>
              photo.startsWith('/images/items/'),
            ) || '/images/items/no-image.svg',
          reward: item.reward,
        }));

        if (!cancelled) {
          setPosts(formattedPosts);
          setPostsError('');
        }
      } catch (error) {
        if (!cancelled) {
          setPostsError(
            error instanceof Error
              ? error.message
              : 'Could not load your posts.',
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingPosts(false);
        }
      }
    }

    void loadPosts();

    return () => {
      cancelled = true;
    };
  }, []);

  // load saved items belonging to the signed-in user
  useEffect(() => {
    let cancelled = false;

    async function loadSavedItems() {
      try {
        const response = await fetch('/api/saved-items', {
          cache: 'no-store',
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || 'Could not load saved items.',
          );
        }

        // convert saved database items into dashboard cards
        const formattedSavedItems: SavedItem[] = (
          data.items as DatabaseItem[]
        ).map((item) => ({
          id: item.id,
          name: item.title,
          location: item.location,

          // show the saved item photo or the placeholder
          image:
            item.photos.find((photo) =>
              photo.startsWith('/images/items/'),
            ) || '/images/items/no-image.svg',
        }));

        if (!cancelled) {
          setSavedItems(formattedSavedItems);
          setSavedItemsError('');
        }
      } catch (error) {
        if (!cancelled) {
          setSavedItemsError(
            error instanceof Error
              ? error.message
              : 'Could not load saved items.',
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingSavedItems(false);
        }
      }
    }

    void loadSavedItems();

    return () => {
      cancelled = true;
    };
  }, []);

  // remove a bookmark without deleting the original item
  const removeSavedItem = async (id: number) => {
    if (removingSavedId !== null) {
      return;
    }

    setRemovingSavedId(id);
    setSavedItemsError('');

    try {
      const response = await fetch('/api/saved-items', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ itemId: id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || 'Could not remove saved item.',
        );
      }

      // remove the saved card after the database confirms success
      setSavedItems((current) =>
        current.filter((item) => item.id !== id),
      );
    } catch (error) {
      setSavedItemsError(
        error instanceof Error
          ? error.message
          : 'Could not remove saved item.',
      );
    } finally {
      setRemovingSavedId(null);
    }
  };

  // load notifications belonging to the signed-in user
  useEffect(() => {
    let cancelled = false;

    async function loadNotifications() {
      try {
        const response = await fetch('/api/notifications', {
          cache: 'no-store',
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || 'Could not load notifications.',
          );
        }

        // convert database notifications into dashboard cards
        const formattedNotifications: Notification[] = (
          data.notifications as DatabaseNotification[]
        ).map((notification) => ({
          id: notification.id,
          title: notification.title,
          description: notification.message,
          time: new Date(notification.createdAt).toLocaleString(
            'en-US',
            {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
              timeZone: 'Pacific/Honolulu',
            },
          ),
          read: notification.read,
          itemId: notification.itemId,
        }));

        if (!cancelled) {
          setNotifications(formattedNotifications);
          setNotificationError('');
        }
      } catch (error) {
        if (!cancelled) {
          setNotificationError(
            error instanceof Error
              ? error.message
              : 'Could not load notifications.',
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingNotifications(false);
        }
      }
    }

    void loadNotifications();

    return () => {
      cancelled = true;
    };
  }, []);

  // count unread notifications
  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  // permanently remove a post from the database
  const removePost = async (id: number) => {
    const confirmed = window.confirm(
      'Are you sure you want to permanently remove this post?',
    );

    if (!confirmed) {
      return;
    }

    setDeletingPostId(id);
    setPostsError('');

    try {
      const response = await fetch(`/api/my-items/${id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || 'Could not remove this post.',
        );
      }

      // remove the card after the database confirms deletion
      setPosts((current) =>
        current.filter((post) => post.id !== id),
      );

      // remove deleted listings from saved items too
      setSavedItems((current) =>
        current.filter((item) => item.id !== id),
      );
    } catch (error) {
      setPostsError(
        error instanceof Error
          ? error.message
          : 'Could not remove this post.',
      );
    } finally {
      setDeletingPostId(null);
    }
  };

  // mark one notification as read in the database
  const markAsRead = async (id: number) => {
    if (updatingNotifications) {
      return;
    }

    setUpdatingNotifications(true);
    setNotificationError('');

    try {
      const response = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || 'Could not update notification.',
        );
      }

      // update the card after the database confirms success
      setNotifications((current) =>
        current.map((notification) =>
          notification.id === id
            ? { ...notification, read: true }
            : notification,
        ),
      );
    } catch (error) {
      setNotificationError(
        error instanceof Error
          ? error.message
          : 'Could not update notification.',
      );
    } finally {
      setUpdatingNotifications(false);
    }
  };

  // mark all notifications as read in the database
  const markAllAsRead = async () => {
    if (updatingNotifications) {
      return;
    }

    setUpdatingNotifications(true);
    setNotificationError('');

    try {
      const response = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ all: true }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || 'Could not update notifications.',
        );
      }

      // update the cards after the database confirms success
      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          read: true,
        })),
      );
    } catch (error) {
      setNotificationError(
        error instanceof Error
          ? error.message
          : 'Could not update notifications.',
      );
    } finally {
      setUpdatingNotifications(false);
    }
  };

  return (
    <main className={styles.page}>
      <div className={styles.layout}>
        {/* dashboard sidebar */}
        <aside className={styles.sidebar}>
          <div className={styles.sidebarHeader}>
            <p className={styles.eyebrow}>YOUR SPACE</p>

            <h2>
              Dashboard
              <span className={styles.goldDot}>.</span>
            </h2>

            <p className={styles.sidebarDescription}>
              Your posts, saved items, and updates — all in one
              place.
            </p>
          </div>

          {/* sidebar navigation */}
          <nav className={styles.sidebarNav}>
            {menu.map(({ id, label, icon: Icon }) => (
              <button
                type="button"
                key={id}
                onClick={() => setActiveTab(id)}
                className={`${styles.navButton} ${
                  activeTab === id ? styles.navActive : ''
                }`}
                aria-current={
                  activeTab === id ? 'page' : undefined
                }
              >
                <Icon size={18} />

                <span>{label}</span>

                {id === 'notifications' &&
                  !loadingNotifications &&
                  unreadCount > 0 && (
                    <span className={styles.notificationBadge}>
                      {unreadCount}
                    </span>
                  )}
              </button>
            ))}
          </nav>

          {/* helpful sidebar card */}
          <div className={styles.helpCard}>
            <div className={styles.helpEmoji}>
              <BoxSeam size={24} />
            </div>

            <div>
              <strong>Found something?</strong>
              <p>Help someone get it back.</p>
            </div>

            <Link
              href="/report"
              aria-label="Report an item"
            >
              <ChevronRight size={17} />
            </Link>
          </div>
        </aside>

        {/* main dashboard content */}
        <div className={styles.mainContent}>
          {/* top navigation */}
          <header className={styles.topBar}>
            <span>
              UH MĀNOA
              <span className={styles.separator}>/</span>
              MY ACCOUNT
            </span>

            <Link
              href="/browse"
              className={styles.browseLink}
            >
              <Search size={15} />
              Browse items
            </Link>
          </header>

          {/* my posts page */}
          {activeTab === 'posts' && (
            <>
              {/* welcome banner */}
              <section className={styles.welcomeBanner}>
                <div className={styles.bannerContent}>
                  <p className={styles.bannerEyebrow}>
                    MADE FOR UH MĀNOA
                  </p>

                  <h1>
                    Lost it?
                    <br />
                    Let&apos;s find it.
                  </h1>

                  <p className={styles.bannerDescription}>
                    One place to post, browse, and reconnect
                    with lost belongings around campus.
                  </p>

                  <div className={styles.bannerButtons}>
                    <Link
                      href="/report"
                      className={styles.primaryButton}
                    >
                      <PlusLg size={15} />
                      Post an item
                    </Link>

                    <Link
                      href="/browse"
                      className={styles.textLink}
                    >
                      Browse campus finds
                      <ChevronRight size={15} />
                    </Link>
                  </div>
                </div>

                {/* laf logo inside the welcome banner */}
                <div
                  className={styles.bannerArtwork}
                  aria-hidden="true"
                >
                  <span className={styles.circleOne} />
                  <span className={styles.circleTwo} />

                  <div className={styles.bannerLogo}>
                    <LafLogo
                      size="large"
                      variant="light"
                      linked={false}
                    />
                  </div>
                </div>
              </section>

              {/* my listings section */}
              <section className={styles.itemsSection}>
                <div className={styles.sectionHeader}>
                  <div>
                    <p className={styles.sectionEyebrow}>
                      YOUR POSTS
                    </p>

                    <h2>Your Listings</h2>

                    <p>
                      Keep track of the items you&apos;ve posted.
                    </p>
                  </div>

                  <span className={styles.itemCount}>
                    {loadingPosts
                      ? 'Loading...'
                      : `${posts.length} items`}
                  </span>
                </div>

                {/* display database errors */}
                {postsError && (
                  <div
                    role="alert"
                    style={{
                      padding: '14px 18px',
                      marginBottom: '20px',
                      borderRadius: '10px',
                      background: '#fff0ed',
                      color: '#a33b2b',
                      border: '1px solid #f0c8c0',
                    }}
                  >
                    {postsError}
                  </div>
                )}

                {/* loading state */}
                {loadingPosts ? (
                  <div className={styles.emptyState}>
                    <BoxSeam size={36} />

                    <h3>Loading your listings...</h3>

                    <p>
                      Getting your posts from the database.
                    </p>
                  </div>
                ) : postsError && posts.length === 0 ? (
                  <div className={styles.emptyState}>
                    <BoxSeam size={36} />

                    <h3>Couldn&apos;t load your listings</h3>

                    <p>
                      Please check your connection and refresh
                      the page.
                    </p>
                  </div>
                ) : posts.length === 0 ? (
                  /* empty listings message */
                  <div className={styles.emptyState}>
                    <BoxSeam size={36} />

                    <h3>No listings yet</h3>

                    <p>
                      Report a lost or found item to create
                      your first listing.
                    </p>

                    <Link
                      href="/report"
                      className={styles.primaryButton}
                    >
                      Create a post
                    </Link>
                  </div>
                ) : (
                  <div className={styles.itemGrid}>
                    {/* display each database post */}
                    {posts.map((post) => (
                      <article
                        className={styles.itemCard}
                        key={post.id}
                        style={{
                          position: 'relative',
                        }}
                      >
                        {/* item photo */}
                        <div className={styles.itemImage}>
                          <Image
                            src={post.image}
                            alt={post.name}
                            fill
                            sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw"
                          />

                          {/* lost or found badge */}
                          <span
                            className={`${styles.typeBadge} ${
                              post.type === 'Lost'
                                ? styles.lostBadge
                                : styles.foundBadge
                            }`}
                          >
                            {post.type}
                          </span>
                        </div>

                        {/* item information */}
                        <div className={styles.itemBody}>
                          <p className={styles.itemDate}>
                            {post.date}
                          </p>

                          <h3>{post.name}</h3>
                          <RewardBadge reward={post.reward} className="mb-2" />

                          <p className={styles.itemLocation}>
                            <GeoAlt size={14} />
                            {post.location}
                          </p>

                          {/* status and delete button */}
                          <div className={styles.itemFooter}>
                            <span
                              className={`${styles.statusBadge} ${
                                post.status === 'Active'
                                  ? styles.activeStatus
                                  : styles.resolvedStatus
                              }`}
                            >
                              {post.status === 'Resolved' && (
                                <CheckCircle size={13} />
                              )}

                              {post.status}
                            </span>

                            {/* delete the post from the database */}
                            <button
                              type="button"
                              onClick={() =>
                                void removePost(post.id)
                              }
                              className={styles.deleteButton}
                              style={{
                                position: 'relative',
                                zIndex: 2,
                              }}
                              aria-label={`Remove ${post.name}`}
                              title="Remove post"
                              disabled={
                                deletingPostId !== null
                              }
                            >
                              <Trash3 size={17} />
                            </button>
                          </div>
                        </div>

                        {/* open the item details when the card is clicked */}
                        <Link
                          href={`/items/${post.id}`}
                          aria-label={`View details for ${post.name}`}
                          title={`View ${post.name}`}
                          style={{
                            position: 'absolute',
                            inset: 0,
                            zIndex: 1,
                            borderRadius: 'inherit',
                            cursor: 'pointer',
                          }}
                        />
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {/* saved items page */}
          {activeTab === 'saved' && (
            <section className={styles.standardSection}>
              <div className={styles.sectionHeader}>
                <div>
                  <p className={styles.sectionEyebrow}>
                    BOOKMARKED ITEMS
                  </p>

                  <h1>Saved Items</h1>

                  <p>
                    Items you&apos;ve saved while browsing.
                  </p>
                </div>
              </div>

              {/* display saved items errors */}
              {savedItemsError && (
                <p
                  role="alert"
                  style={{
                    color: '#a33b2b',
                    background: '#fff0ed',
                    padding: '12px 16px',
                    borderRadius: '10px',
                  }}
                >
                  {savedItemsError}
                </p>
              )}

              {/* saved items loading state */}
              {loadingSavedItems ? (
                <div className={styles.emptyState}>
                  <Bookmark size={36} />

                  <h3>Loading saved items...</h3>

                  <p>
                    Getting your bookmarks from the database.
                  </p>
                </div>
              ) : savedItems.length === 0 && !savedItemsError ? (
                <div className={styles.emptyState}>
                  <Bookmark size={36} />

                  <h3>No saved items yet</h3>

                  <p>
                    Browse campus items and save anything you
                    want to find again later.
                  </p>

                  <Link
                    href="/browse"
                    className={styles.primaryButton}
                  >
                    Browse items
                  </Link>
                </div>
              ) : (
                <div className={styles.itemGrid}>
                  {/* display saved items from postgresql */}
                  {savedItems.map((item) => (
                    <article
                      className={styles.itemCard}
                      key={item.id}
                      style={{
                        position: 'relative',
                      }}
                    >
                      {/* saved item photo */}
                      <div className={styles.itemImage}>
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="(max-width: 700px) 100vw, 33vw"
                        />
                      </div>

                      {/* saved item information */}
                      <div className={styles.itemBody}>
                        <h3>{item.name}</h3>

                        <p className={styles.itemLocation}>
                          <GeoAlt size={14} />
                          {item.location}
                        </p>

                        {/* bookmark status and remove button */}
                        <div className={styles.itemFooter}>
                          <span className={styles.savedLabel}>
                            <Bookmark size={14} />
                            Saved
                          </span>

                          {/* remove the bookmark without deleting the item */}
                          <button
                            type="button"
                            onClick={() =>
                              void removeSavedItem(item.id)
                            }
                            className={styles.deleteButton}
                            style={{
                              position: 'relative',
                              zIndex: 2,
                            }}
                            aria-label={`Unsave ${item.name}`}
                            title="Remove bookmark"
                            disabled={removingSavedId !== null}
                          >
                            <Trash3 size={17} />
                          </button>
                        </div>
                      </div>

                      {/* open the saved item details */}
                      <Link
                        href={`/items/${item.id}`}
                        aria-label={`View details for ${item.name}`}
                        title={`View ${item.name}`}
                        style={{
                          position: 'absolute',
                          inset: 0,
                          zIndex: 1,
                          borderRadius: 'inherit',
                          cursor: 'pointer',
                        }}
                      />
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* notifications page */}
          {activeTab === 'notifications' && (
            <section className={styles.standardSection}>
              <div className={styles.sectionHeader}>
                <div>
                  <p className={styles.sectionEyebrow}>
                    NOTIFICATIONS
                  </p>

                  <h1>Your Updates</h1>

                  <p>
                    Stay updated on your posts and possible
                    matches.
                  </p>
                </div>

                {/* mark every notification as read */}
                <button
                  type="button"
                  onClick={() => void markAllAsRead()}
                  className={styles.markAllButton}
                  disabled={
                    unreadCount === 0 ||
                    loadingNotifications ||
                    updatingNotifications
                  }
                >
                  Mark all as read
                </button>
              </div>

              {/* notification loading message */}
              {loadingNotifications && (
                <p role="status">
                  Loading your notifications...
                </p>
              )}

              {/* notification error message */}
              {notificationError && (
                <p
                  role="alert"
                  style={{
                    color: '#a33b2b',
                    background: '#fff0ed',
                    padding: '12px 16px',
                    borderRadius: '10px',
                  }}
                >
                  {notificationError}
                </p>
              )}

              {/* empty notifications message */}
              {!loadingNotifications &&
                !notificationError &&
                notifications.length === 0 && (
                  <div className={styles.emptyState}>
                    <Bell size={36} />

                    <h3>All caught up!</h3>

                    <p>
                      You don&apos;t have any notifications yet.
                    </p>
                  </div>
                )}

              {/* notification list */}
              <div className={styles.notificationList}>
                {notifications.map((notification) => (
                  <article
                    key={notification.id}
                    className={`${styles.notificationCard} ${
                      !notification.read
                        ? styles.unreadNotification
                        : ''
                    }`}
                  >
                    <div className={styles.bellIcon}>
                      <Bell size={20} />
                    </div>

                    <div className={styles.notificationText}>
                      <h3>
                        {notification.itemId ? (
                          <Link
                            href={`/items/${notification.itemId}`}
                          >
                            {notification.title}
                          </Link>
                        ) : (
                          notification.title
                        )}
                      </h3>

                      <p>{notification.description}</p>

                      <small>{notification.time}</small>
                    </div>

                    {/* mark an individual notification as read */}
                    {!notification.read && (
                      <button
                        type="button"
                        className={styles.readButton}
                        onClick={() =>
                          void markAsRead(notification.id)
                        }
                        aria-label={`Mark ${notification.title} as read`}
                        title="Mark as read"
                        disabled={updatingNotifications}
                      >
                        <span />
                      </button>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* settings page */}
          {activeTab === 'settings' && (
            <section className={styles.standardSection}>
              <div className={styles.sectionHeader}>
                <div>
                  <p className={styles.sectionEyebrow}>
                    YOUR ACCOUNT
                  </p>

                  <h1>Account Settings</h1>

                  <p>
                    Manage your account and preferences.
                  </p>
                </div>
              </div>

              {/* future settings section */}
              <div className={styles.settingsCard}>
                <div className={styles.settingsIcon}>
                  <Gear size={24} />
                </div>

                <h2>More features coming soon</h2>

                <p>
                  Account settings and notification preferences
                  will be available in a future update.
                </p>
              </div>
            </section>
          )}

          {/* dashboard footer text */}
          <div className={styles.bottomMessage}>
            MADE FOR THE MĀNOA COMMUNITY
          </div>
        </div>
      </div>
    </main>
  );
}
