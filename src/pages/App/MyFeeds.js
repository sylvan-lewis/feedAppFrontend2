import React, { useEffect, useContext, useState } from "react";

import InfiniteScroll from "react-infinite-scroll-component";

import MyProfile from "../../components/MyProfile";
import FeedCard from "../../components/FeedCard";

import { AppContext } from "../../context/applicationContext";
import LoadingIndicator from "../../components/LoadingIndicator";

import { getMyFeedsApi } from "../../util/ApiUtil";

const MyFeeds = () => {
  const appContext = useContext(AppContext); // get the app context
  const token = appContext.getSession(); //retrieve the token from cookie
  const userData = appContext.getUserData(); // retrieve userData from Appcontext

  const [feedsData, setFeedsData] = useState([]); // this will contain all the feeds associated with the user on the page
  const [pageNumber, setPageNumber] = useState(0); // this will keep track of the page number
  const [hasMore, setHasMore] = useState(true); // this will keep track of whether there are more feeds to load or not



  
  useEffect(() => {
    document.title = "My Feeds | Feed App";
    getMyFeeds(0);
  }, []);

  const getMyFeeds = async (loadPageNumber) => {
    if (loadPageNumber === 0) {
      setFeedsData([]);
    }

    const apiResponse = await getMyFeedsApi(token, loadPageNumber);
    if (apiResponse.status === 1) {
      let feedsDataNew = [];
      if (loadPageNumber !== 0) {
        feedsDataNew = feedsData;
      }
      feedsDataNew.push(...apiResponse.payLoad.content);
      setFeedsData(feedsDataNew);

      setPageNumber(loadPageNumber + 1);

      if (loadPageNumber === apiResponse.payLoad.totalPages) {
        setHasMore(false);
      } else {
        setHasMore(true);
      }
    }
  };

  if (!userData) {
    return <LoadingIndicator />;
  }

  return (
    <main className="grid grid-cols-1 lg:grid-cols-2 gap-6 my-12 mx-0 md:mx-12 w-2xl container px-2 mx-auto">
      <MyProfile />
      <article>
        <InfiniteScroll
          dataLength={feedsData.length}
          next={() => getMyFeeds(pageNumber)}
          hasMore={hasMore}
          endMessage={
            <p className="text-center">
              <b>Yay! You have seen it all.</b>
            </p>
          }
          refreshFunction={() => getMyFeeds(0)}
          pullDownToRefresh
          pullDownToRefreshThreshold={50}
          pullDownToRefreshContent={
            <h3 className="text-center">&#8595; Pull down to refresh</h3>
          }
          releaseToRefreshContent={
            <h3 className="text-center">&#8593; Release to refresh</h3>
          }
        >
          <div className="mt-3">
            {feedsData.map(
              ({ feedId, picture, content, createdOn, feedMetaData, user }) => (
                <FeedCard
                  key={feedId}
                  feedId={feedId}
                  picture={picture}
                  content={content}
                  createdOn={createdOn}
                  username={user.username}
                  firstName={user.firstName}
                  lastName={user.lastName}
                  profilePicture={user.profile.picture}
                  feedMetaData={feedMetaData}
                  loadOnDelete={getMyFeeds}
                />
              )
            )}
          </div>
        </InfiniteScroll>
      </article>
    </main>
  );
};

export default MyFeeds;
