'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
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
};

// sample saved items until this feature is implemented
const savedItems = [
  {
    id: 4,
    name: 'AirPods case',
    location: 'Hamilton Library',
    image: '/images/items/airpod.jpg',
  },
  {
    id: 5,
    name: 'Set of keys',
    location: 'Campus Center',
    image: '/images/items/keys.jpg',
  },
];

// sample notifications until issue 20 is implemented
const initialNotifications = [
  {
    id: 1,
    title: 'Possible match for your wallet',
    description:
      'Someone reported a similar item near Hamilton Library.',
    time: '2 hours ago',
    read: false,
  },
  {
    id: 2,
    title: 'Your report was updated',
    description:
      'Your water bottle listing was marked as resolved.',
    time: 'Yesterday',
    read: false,
  },
];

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

  // stores the current user's database posts
  const [posts, setPosts] = useState<Post[]>([]);

  // tracks when posts are loading
  const [loadingPosts, setLoadingPosts] = useState(true);

  // tracks which post is being deleted
  const [deletingPostId, setDeletingPostId] = useState<number | null>(
    null,
  );

  // displays database errors
  const [postsError, setPostsError] = useState('');

  // stores sample notifications
  const [notifications, setNotifications] = useState(
    initialNotifications,
  );

  // retrieves the signed-in user's posts from the database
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

          // use the item's uploaded photo when available
          image:
            item.photos.find((photo) =>
              photo.startsWith('/images/items/'),
            ) || '/images/items/no-image.svg',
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

  // counts unread notifications
  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  // permanently removes a post from the database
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

      // remove the card only after the database confirms deletion
      setPosts((current) =>
        current.filter((post) => post.id !== id),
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

  // marks one sample notification as read
  const markAsRead = (id: number) => {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id
          ? { ...notification, read: true }
          : notification,
      ),
    );
  };

  // marks all sample notifications as read
  const markAllAsRead = () => {
    setNotifications((current) =>
      current.map((notification) => ({
        ...notification,
        read: true,
      })),
    );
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

                {id === 'notifications' && unreadCount > 0 && (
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

                {/* show an error if a database request fails */}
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
                    {/* displays database posts as item cards */}
                    {posts.map((post) => (
                      <article
                        className={styles.itemCard}
                        key={post.id}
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

                            {/* deletes the post from the database */}
                            <button
                              type="button"
                              onClick={() =>
                                void removePost(post.id)
                              }
                              className={styles.deleteButton}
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

              <div className={styles.itemGrid}>
                {savedItems.map((item) => (
                  <article
                    className={styles.itemCard}
                    key={item.id}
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

                      <div className={styles.itemFooter}>
                        <span className={styles.savedLabel}>
                          <Bookmark size={14} />
                          Saved
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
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

                {/* marks every sample notification as read */}
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className={styles.markAllButton}
                  disabled={unreadCount === 0}
                >
                  Mark all as read
                </button>
              </div>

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
                      <h3>{notification.title}</h3>

                      <p>{notification.description}</p>

                      <small>{notification.time}</small>
                    </div>

                    {/* marks one notification as read */}
                    {!notification.read && (
                      <button
                        type="button"
                        className={styles.readButton}
                        onClick={() =>
                          markAsRead(notification.id)
                        }
                        aria-label={`Mark ${notification.title} as read`}
                        title="Mark as read"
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